import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { accountMovements, intermediaries, pdfInvoices, paymentTransactions } from '@/lib/db/schema';
import { eq, desc, sum, sql, and } from 'drizzle-orm';
import { requirePermission } from '@/lib/auth-middleware';

// GET - جلب بيانات حسابات الوسطاء
export const GET = requirePermission('manage_finances')(async (request, user) => {
  try {
    const { searchParams } = new URL(request.url);
    const intermediaryId = searchParams.get('intermediaryId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // جلب قائمة الوسطاء للمستخدم
    const userIntermediaries = await db
      .select({
        id: intermediaries.id,
        name: intermediaries.name,
        type: intermediaries.type,
        currentBalance: intermediaries.currentBalance,
        email: intermediaries.email,
        phone: intermediaries.phone,
      })
      .from(intermediaries)
      .where(eq(intermediaries.userId, user.id))
      .orderBy(intermediaries.name);

    if (userIntermediaries.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          intermediaries: [],
          selectedIntermediary: null,
          summary: {},
          movements: [],
          invoiceHistory: [],
        },
      });
    }

    // إذا لم يتم تحديد وسيط معين، نختار الأول
    const selectedIntermediaryId = intermediaryId || userIntermediaries[0].id;

    // التحقق من أن الوسيط المختار ينتمي للمستخدم
    const selectedIntermediary = userIntermediaries.find(i => i.id === selectedIntermediaryId);
    if (!selectedIntermediary) {
      return NextResponse.json(
        { success: false, message: 'الوسيط غير موجود' },
        { status: 404 }
      );
    }

    // بناء شروط التصفية بالتاريخ
    const conditions = [eq(accountMovements.userId, user.id)];
    if (startDate) {
      conditions.push(sql`${accountMovements.createdAt} >= ${startDate}`);
    }
    if (endDate) {
      conditions.push(sql`${accountMovements.createdAt} <= ${endDate}`);
    }
    const dateConditions = and(...conditions);

    // 1. جلب جميع الحركات للوسيط المختار
    const intermediaryMovements = await db
      .select({
        id: accountMovements.id,
        movementType: accountMovements.movementType,
        amount: accountMovements.amount,
        description: accountMovements.description,
        createdAt: accountMovements.createdAt,
        relatedType: accountMovements.relatedType,
        relatedId: accountMovements.relatedId,
      })
      .from(accountMovements)
      .where(
        and(
          dateConditions,
          eq(accountMovements.accountType, 'intermediary'),
          eq(accountMovements.accountId, selectedIntermediaryId)
        )
      )
      .orderBy(desc(accountMovements.createdAt));

    // حساب الإجماليات للوسيط المختار
    const totalCredits = intermediaryMovements
      .filter(m => m.movementType === 'credit')
      .reduce((sum, m) => sum + parseFloat(m.amount), 0);

    const totalDebits = intermediaryMovements
      .filter(m => m.movementType === 'debit')
      .reduce((sum, m) => sum + parseFloat(m.amount), 0);

    const netBalance = totalCredits - totalDebits;

    // 2. جلب تاريخ الفواتير المرتبطة بالوسيط
    const invoiceHistory = await db
      .select({
        invoiceId: pdfInvoices.id,
        invoiceNumber: pdfInvoices.invoiceNumber,
        totalAmount: pdfInvoices.totalAmount,
        paidAmount: pdfInvoices.paidAmount,
        paymentStatus: pdfInvoices.paymentStatus,
        ourPercentage: pdfInvoices.ourPercentage,
        theirPercentage: pdfInvoices.theirPercentage,
        vatRate: pdfInvoices.vatRate,
        createdAt: pdfInvoices.createdAt,
        // جلب معلومات آخر دفعة
        lastPaymentAmount: paymentTransactions.amount,
        lastPaymentType: paymentTransactions.paymentType,
        lastPaymentDate: paymentTransactions.transactionDate,
      })
      .from(pdfInvoices)
      .leftJoin(paymentTransactions, 
        and(
          eq(paymentTransactions.invoiceId, pdfInvoices.id),
          // نأخذ آخر دفعة فقط
          sql`${paymentTransactions.id} = (
            SELECT pt2.id 
            FROM payment_transactions pt2 
            WHERE pt2.invoice_id = ${pdfInvoices.id} 
            ORDER BY pt2.created_at DESC 
            LIMIT 1
          )`
        )
      )
      .where(
        and(
          eq(pdfInvoices.userId, user.id),
          eq(pdfInvoices.intermediaryId, selectedIntermediaryId)
        )
      )
      .orderBy(desc(pdfInvoices.createdAt));

    // 3. حساب إجماليات جميع الوسطاء للمقارنة
    const allIntermediariesSummary = await Promise.all(
      userIntermediaries.map(async (inter) => {
        const movements = await db
          .select({
            movementType: accountMovements.movementType,
            amount: accountMovements.amount,
          })
          .from(accountMovements)
          .where(
            and(
              dateConditions,
              eq(accountMovements.accountType, 'intermediary'),
              eq(accountMovements.accountId, inter.id)
            )
          );

        const credits = movements
          .filter(m => m.movementType === 'credit')
          .reduce((sum, m) => sum + parseFloat(m.amount), 0);

        const debits = movements
          .filter(m => m.movementType === 'debit')
          .reduce((sum, m) => sum + parseFloat(m.amount), 0);

        const balance = credits - debits;

        return {
          ...inter,
          totalCredits: credits,
          totalDebits: debits,
          netBalance: balance,
          owesUs: Math.max(0, balance), // ما يدين لنا
          weOwe: Math.abs(Math.min(0, balance)), // ما ندين له
        };
      })
    );

    // 4. حساب إحصائيات عامة
    const totalOwedToUs = allIntermediariesSummary
      .reduce((sum, inter) => sum + inter.owesUs, 0);
    
    const totalWeOwe = allIntermediariesSummary
      .reduce((sum, inter) => sum + inter.weOwe, 0);

    return NextResponse.json({
      success: true,
      data: {
        intermediaries: userIntermediaries,
        selectedIntermediary: selectedIntermediary,
        summary: {
          totalCredits: totalCredits,
          totalDebits: totalDebits,
          netBalance: netBalance,
          owesUs: Math.max(0, netBalance),
          weOwe: Math.abs(Math.min(0, netBalance)),
          totalOwedToUs: totalOwedToUs,
          totalWeOwe: totalWeOwe,
        },
        movements: intermediaryMovements,
        invoiceHistory: invoiceHistory,
        allIntermediariesSummary: allIntermediariesSummary,
      },
    });

  } catch (error) {
    console.error('Intermediary accounts error:', error);
    return NextResponse.json(
      { success: false, message: 'خطأ في جلب بيانات حسابات الوسطاء' },
      { status: 500 }
    );
  }
});

// POST - إضافة حركة يدوية للحساب
export const POST = requirePermission('manage_finances')(async (request, user) => {
  try {
    const body = await request.json();
    const { 
      intermediaryId, 
      movementType, 
      amount, 
      description 
    } = body;

    // التحقق من البيانات
    if (!intermediaryId || !movementType || !amount || !description) {
      return NextResponse.json(
        { success: false, message: 'جميع البيانات مطلوبة' },
        { status: 400 }
      );
    }

    if (!['credit', 'debit'].includes(movementType)) {
      return NextResponse.json(
        { success: false, message: 'نوع الحركة غير صحيح' },
        { status: 400 }
      );
    }

    if (parseFloat(amount) <= 0) {
      return NextResponse.json(
        { success: false, message: 'المبلغ يجب أن يكون أكبر من صفر' },
        { status: 400 }
      );
    }

    // التحقق من وجود الوسيط
    const [intermediary] = await db
      .select()
      .from(intermediaries)
      .where(
        and(
          eq(intermediaries.id, intermediaryId),
          eq(intermediaries.userId, user.id)
        )
      )
      .limit(1);

    if (!intermediary) {
      return NextResponse.json(
        { success: false, message: 'الوسيط غير موجود' },
        { status: 404 }
      );
    }

    // إضافة الحركة
    await db.insert(accountMovements).values({
      userId: user.id,
      relatedId: null,
      relatedType: 'manual',
      accountType: 'intermediary',
      accountId: intermediaryId,
      movementType: movementType,
      amount: parseFloat(amount).toString(),
      description: `حركة يدوية: ${description}`,
    });

    return NextResponse.json({
      success: true,
      message: 'تم إضافة الحركة بنجاح',
    });

  } catch (error) {
    console.error('Add manual movement error:', error);
    return NextResponse.json(
      { success: false, message: 'خطأ في إضافة الحركة' },
      { status: 500 }
    );
  }
});