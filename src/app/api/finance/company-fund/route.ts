import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { accountMovements, companies, intermediaries, pdfInvoices, paymentTransactions } from '@/lib/db/schema';
import { eq, desc, sum, sql, and } from 'drizzle-orm';
import { requirePermission } from '@/lib/auth-middleware';

// GET - جلب بيانات صندوق الشركة
export const GET = requirePermission('manage_finances')(async (request, user) => {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // جلب قائمة الشركات للمستخدم
    const userCompanies = await db
      .select({
        id: companies.id,
        name: companies.name,
      })
      .from(companies)
      .where(eq(companies.userId, user.id))
      .orderBy(companies.name);

    if (userCompanies.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          companies: [],
          summary: {},
          movements: [],
          receivables: [],
        },
      });
    }

    // إذا لم يتم تحديد شركة معينة، نختار الأولى
    const selectedCompanyId = companyId || userCompanies[0].id;

    // التحقق من أن الشركة المختارة تنتمي للمستخدم
    const selectedCompany = userCompanies.find(c => c.id === selectedCompanyId);
    if (!selectedCompany) {
      return NextResponse.json(
        { success: false, message: 'الشركة غير موجودة' },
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

    // 1. جلب إجمالي الأرباح والأرصدة للشركة
    const companyMovements = await db
      .select({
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
          eq(accountMovements.accountType, 'company'),
          eq(accountMovements.accountId, selectedCompanyId)
        )
      )
      .orderBy(desc(accountMovements.createdAt));

    // حساب الإجماليات
    const totalCredits = companyMovements
      .filter(m => m.movementType === 'credit')
      .reduce((sum, m) => sum + parseFloat(m.amount), 0);

    const totalDebits = companyMovements
      .filter(m => m.movementType === 'debit')
      .reduce((sum, m) => sum + parseFloat(m.amount), 0);

    const netBalance = totalCredits - totalDebits;

    // 2. جلب المطالبات من الوسطاء (ما يدينون لنا به)
    const intermediaryDebts = await db
      .select({
        intermediaryId: accountMovements.accountId,
        intermediaryName: intermediaries.name,
        movementType: accountMovements.movementType,
        amount: accountMovements.amount,
        description: accountMovements.description,
        createdAt: accountMovements.createdAt,
      })
      .from(accountMovements)
      .leftJoin(intermediaries, eq(accountMovements.accountId, intermediaries.id))
      .where(
        and(
          dateConditions,
          eq(accountMovements.accountType, 'intermediary')
        )
      )
      .orderBy(desc(accountMovements.createdAt));

    // تجميع المطالبات حسب الوسيط
    const intermediaryBalances = intermediaryDebts.reduce((acc: any, movement) => {
      const key = movement.intermediaryId;
      if (!acc[key]) {
        acc[key] = {
          intermediaryId: movement.intermediaryId,
          intermediaryName: movement.intermediaryName || 'غير محدد',
          totalCredits: 0,
          totalDebits: 0,
          netBalance: 0,
          movements: [],
        };
      }

      acc[key].movements.push(movement);
      
      if (movement.movementType === 'credit') {
        acc[key].totalCredits += parseFloat(movement.amount);
      } else {
        acc[key].totalDebits += parseFloat(movement.amount);
      }
      
      acc[key].netBalance = acc[key].totalCredits - acc[key].totalDebits;
      return acc;
    }, {});

    // 3. جلب آخر الفواتير المسددة للشركة
    const recentInvoices = await db
      .select({
        id: pdfInvoices.id,
        invoiceNumber: pdfInvoices.invoiceNumber,
        totalAmount: pdfInvoices.totalAmount,
        paidAmount: pdfInvoices.paidAmount,
        paymentStatus: pdfInvoices.paymentStatus,
        createdAt: pdfInvoices.createdAt,
        ourPercentage: pdfInvoices.ourPercentage,
        theirPercentage: pdfInvoices.theirPercentage,
        vatRate: pdfInvoices.vatRate,
      })
      .from(pdfInvoices)
      .where(
        and(
          eq(pdfInvoices.userId, user.id),
          eq(pdfInvoices.companyId, selectedCompanyId),
          sql`${pdfInvoices.paymentStatus} IN ('paid', 'partial')`
        )
      )
      .orderBy(desc(pdfInvoices.createdAt))
      .limit(10);

    return NextResponse.json({
      success: true,
      data: {
        companies: userCompanies,
        selectedCompany: selectedCompany,
        summary: {
          totalProfits: totalCredits,
          totalDebits: totalDebits,
          netBalance: netBalance,
          totalIntermediaryDebt: Object.values(intermediaryBalances)
            .reduce((sum: number, int: any) => sum + Math.max(0, int.netBalance), 0), // فقط الأرصدة الموجبة (ما يدينون لنا)
          totalOurDebt: Object.values(intermediaryBalances)
            .reduce((sum: number, int: any) => sum + Math.abs(Math.min(0, int.netBalance)), 0), // فقط الأرصدة السالبة (ما ندين لهم)
        },
        movements: companyMovements,
        intermediaryBalances: Object.values(intermediaryBalances),
        recentInvoices: recentInvoices,
      },
    });

  } catch (error) {
    console.error('Company fund error:', error);
    return NextResponse.json(
      { success: false, message: 'خطأ في جلب بيانات الصندوق' },
      { status: 500 }
    );
  }
});