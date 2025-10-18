import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { paymentTransactions, pdfInvoices, companies, clients, accountMovements } from '@/lib/db/schema';
import { eq, desc, sum, sql, and } from 'drizzle-orm';
import { requireAuth, hasPermission } from '@/lib/auth-middleware';
import { z } from 'zod';

const recordPaymentSchema = z.object({
  invoiceId: z.string().min(1, 'معرف الفاتورة مطلوب'),
  amount: z.number().min(0.01, 'مبلغ الدفعة مطلوب'),
  paymentMethod: z.enum(['bank', 'cash', 'card', 'other']),
  paymentType: z.enum(['bank', 'cash']), // نوع الدفع الجديد
  notes: z.string().optional(),
  transactionDate: z.string().optional(),
});

// GET - جلب معاملات الدفع
export const GET = requireAuth(async (request, user) => {
  if (!hasPermission(user, 'manage_finances')) {
    return NextResponse.json(
      { success: false, message: 'ليس لديك صلاحية للوصول' },
      { status: 403 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const invoiceId = searchParams.get('invoiceId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // بناء شروط المرشح
    const conditions = [eq(pdfInvoices.userId, user.id)];
    
    if (invoiceId) {
      conditions.push(eq(paymentTransactions.invoiceId, invoiceId));
    }
    
    if (startDate) {
      conditions.push(sql`${paymentTransactions.transactionDate} >= ${startDate}`);
    }
    
    if (endDate) {
      conditions.push(sql`${paymentTransactions.transactionDate} <= ${endDate}`);
    }

    const query = db
      .select({
        id: paymentTransactions.id,
        invoiceId: paymentTransactions.invoiceId,
        amount: paymentTransactions.amount,
        paymentMethod: paymentTransactions.paymentMethod,
        transactionDate: paymentTransactions.transactionDate,
        notes: paymentTransactions.notes,
        createdAt: paymentTransactions.createdAt,
        // معلومات الفاتورة
        invoiceNumber: pdfInvoices.invoiceNumber,
        clientName: clients.name,
        companyName: companies.name,
      })
      .from(paymentTransactions)
      .leftJoin(pdfInvoices, eq(paymentTransactions.invoiceId, pdfInvoices.id))
      .leftJoin(clients, eq(pdfInvoices.clientId, clients.id))
      .leftJoin(companies, eq(pdfInvoices.companyId, companies.id))
      .where(and(...conditions))
      .orderBy(desc(paymentTransactions.createdAt))
      .limit(limit)
      .offset(offset);

    const payments = await query;

    return NextResponse.json({
      success: true,
      data: payments,
    });
  } catch (error) {
    console.error('Get payments error:', error);
    return NextResponse.json(
      { success: false, message: 'خطأ في جلب البيانات' },
      { status: 500 }
    );
  }
};

// POST - تسجيل دفعة جديدة مع الحسابات المعقدة
export const POST = requireAuth(async (request, user) => {
  if (!hasPermission(user, 'manage_finances')) {
    return NextResponse.json(
      { success: false, message: 'ليس لديك صلاحية للوصول' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    
    // التحقق من صحة البيانات
    const validatedData = recordPaymentSchema.parse(body);

    // التحقق من وجود الفاتورة
    const [invoice] = await db
      .select()
      .from(pdfInvoices)
      .where(eq(pdfInvoices.id, validatedData.invoiceId))
      .limit(1);

    if (!invoice || invoice.userId !== user.id) {
      return NextResponse.json(
        { success: false, message: 'الفاتورة غير موجودة' },
        { status: 404 }
      );
    }

    // حساب المبلغ المدفوع الحالي
    const currentPaidAmount = parseFloat(invoice.paidAmount || '0');
    const totalAmount = parseFloat(invoice.totalAmount);
    const remainingAmount = totalAmount - currentPaidAmount;

    // التحقق من صحة مبلغ الدفعة
    if (validatedData.amount > remainingAmount) {
      return NextResponse.json(
        { success: false, message: 'مبلغ الدفعة يتجاوز المبلغ المتبقي' },
        { status: 400 }
      );
    }

    // الحسابات المعقدة للقيمة المضافة للدفعة الجزئية
    const vatRate = parseFloat(invoice.vatRate || '21');
    const ourPercentage = parseFloat(invoice.ourPercentage || '0');
    const theirPercentage = parseFloat(invoice.theirPercentage || '0');

    // حساب القيم بناءً على المبلغ المدفوع فقط (وليس الإجمالي)
    const paymentAmountWithoutVat = validatedData.amount / (1 + vatRate / 100);
    const paymentVatAmount = validatedData.amount - paymentAmountWithoutVat;
    
    // حساب النسب مباشرة من القيمة المضافة للدفعة الجزئية
    const ourProfitFromPayment = (paymentVatAmount * ourPercentage) / 100;
    const theirProfitFromPayment = (paymentVatAmount * theirPercentage) / 100;

    // حساب تأثير الدفعة على الأرصدة حسب نوع الدفع
    let movementsData = [];
    
    if (validatedData.paymentType === 'bank') {
      // الدفع البنكي: نحن استلمنا المال
      // 1. نسجل أرباحنا مباشرة
      if (ourProfitFromPayment > 0) {
        movementsData.push({
          relatedId: validatedData.invoiceId,
          relatedType: 'pdf_invoice',
          accountType: 'company',
          accountId: invoice.companyId,
          movementType: 'credit',
          amount: ourProfitFromPayment,
          description: `أرباحنا من دفع بنكي ${ourProfitFromPayment.toFixed(2)}€ - فاتورة ${invoice.invoiceNumber}`,
        });
      }

      // 2. الوسيط يستحق (المبلغ الأساسي + نصيبه من الربح)
      const intermediaryTotalDue = paymentAmountWithoutVat + theirProfitFromPayment;
      if (intermediaryTotalDue > 0) {
        movementsData.push({
          relatedId: validatedData.invoiceId,
          relatedType: 'pdf_invoice',
          accountType: 'intermediary',
          accountId: invoice.intermediaryId,
          movementType: 'credit',
          amount: intermediaryTotalDue,
          description: `استحقاق وسيط من دفع بنكي ${intermediaryTotalDue.toFixed(2)}€ (${paymentAmountWithoutVat.toFixed(2)}€ أساسي + ${theirProfitFromPayment.toFixed(2)}€ ربح) - فاتورة ${invoice.invoiceNumber}`,
        });
      }

    } else {
      // الدفع النقدي: الوسيط استلم المال
      // 1. نسجل أرباحنا مباشرة  
      if (ourProfitFromPayment > 0) {
        movementsData.push({
          relatedId: validatedData.invoiceId,
          relatedType: 'pdf_invoice',
          accountType: 'company',
          accountId: invoice.companyId,
          movementType: 'credit',
          amount: ourProfitFromPayment,
          description: `أرباحنا من دفع نقدي ${ourProfitFromPayment.toFixed(2)}€ - فاتورة ${invoice.invoiceNumber}`,
        });
      }

      // 2. نطالب الوسيط بنصيبنا فقط (لأنه استلم المال)
      if (ourProfitFromPayment > 0) {
        movementsData.push({
          relatedId: validatedData.invoiceId,
          relatedType: 'pdf_invoice',
          accountType: 'intermediary',
          accountId: invoice.intermediaryId,
          movementType: 'debit',
          amount: ourProfitFromPayment,
          description: `نطالب الوسيط بنصيبنا ${ourProfitFromPayment.toFixed(2)}€ - دفع نقدي فاتورة ${invoice.invoiceNumber}`,
        });
      }
    }

    // تسجيل الدفعة
    const [newPayment] = await db
      .insert(paymentTransactions)
      .values({
        invoiceId: validatedData.invoiceId,
        amount: validatedData.amount.toString(),
        paymentMethod: validatedData.paymentMethod,
        paymentType: validatedData.paymentType, // الحقل الجديد
        transactionDate: validatedData.transactionDate 
          ? new Date(validatedData.transactionDate) 
          : new Date(),
        notes: `${validatedData.paymentType === 'bank' ? 'دفع بنكي' : 'دفع نقدي'} - ${validatedData.notes || ''}`,
      })
      .returning();

    // تحديث المبلغ المدفوع في الفاتورة
    const newPaidAmount = currentPaidAmount + validatedData.amount;
    const newStatus = newPaidAmount >= totalAmount ? 'paid' : 'partial';

    await db
      .update(pdfInvoices)
      .set({
        paidAmount: newPaidAmount.toString(),
        paymentStatus: newStatus,
        updatedAt: new Date(),
      })
      .where(eq(pdfInvoices.id, validatedData.invoiceId));

    // إذا تم الدفع بالكامل، نقل الفاتورة لسجل الفواتير المدفوعة
    if (newStatus === 'paid') {
      // تحديث حالة الفاتورة لتظهر في سجل الفواتير
      await db
        .update(pdfInvoices)
        .set({
          invoiceData: sql`${pdfInvoices.invoiceData} || ${{ 
            movedToArchive: true,
            archivedAt: new Date().toISOString(),
            finalAccountingData: {
              totalAmount,
              paymentType: validatedData.paymentType,
              totalPayments: newPaidAmount,
              fullyPaidAt: new Date().toISOString()
            }
          }}`,
        })
        .where(eq(pdfInvoices.id, validatedData.invoiceId));
    }

    // تسجيل حركات الحسابات
    if (movementsData.length > 0) {
      for (const movement of movementsData) {
        await db.insert(accountMovements).values({
          userId: user.id,
          ...movement,
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        payment: newPayment,
        calculatedAmounts: {
          paymentAmount: validatedData.amount,
          paymentAmountWithoutVat,
          paymentVatAmount,
          ourProfitFromPayment,
          theirProfitFromPayment,
          paymentType: validatedData.paymentType,
          totalInvoiceAmount: totalAmount,
          remainingAmount: totalAmount - newPaidAmount,
        },
      },
      message: 'تم تسجيل الدفعة بنجاح',
    });
  } catch (error) {
    console.error('Record payment error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: 'بيانات غير صحيحة', errors: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'خطأ في تسجيل الدفعة' },
      { status: 500 }
    );
  }
};