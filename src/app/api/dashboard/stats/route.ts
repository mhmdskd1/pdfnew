import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { pdfInvoices, clients, companies } from '@/lib/db/schema';
import { eq, and, gte } from 'drizzle-orm';
import { requireAuth } from '@/lib/auth-middleware';

export const GET = requireAuth(async (request, user) => {
  try {
    // تاريخ اليوم
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // جلب إحصائيات الفواتير
    const allInvoices = await db
      .select({
        id: pdfInvoices.id,
        totalAmount: pdfInvoices.totalAmount,
        paidAmount: pdfInvoices.paidAmount,
        paymentStatus: pdfInvoices.paymentStatus,
        createdAt: pdfInvoices.createdAt,
        invoiceNumber: pdfInvoices.invoiceNumber,
        clientName: clients.name,
      })
      .from(pdfInvoices)
      .leftJoin(clients, eq(pdfInvoices.clientId, clients.id))
      .where(eq(pdfInvoices.userId, user.id))
      .orderBy(pdfInvoices.createdAt);

    // حساب الإحصائيات
    const totalInvoices = allInvoices.length;
    const unpaidInvoices = allInvoices.filter(inv => inv.paymentStatus === 'unpaid').length;
    const partialPaidInvoices = allInvoices.filter(inv => inv.paymentStatus === 'partial').length;
    const todayInvoices = allInvoices.filter(inv => {
      const invDate = new Date(inv.createdAt);
      invDate.setHours(0, 0, 0, 0);
      return invDate.getTime() === today.getTime();
    }).length;

    // حساب الإيرادات
    const totalRevenue = allInvoices
      .filter(inv => inv.paymentStatus === 'paid')
      .reduce((sum, inv) => sum + Number(inv.totalAmount), 0);

    // الإيرادات الشهرية
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);
    
    const monthlyRevenue = allInvoices
      .filter(inv => {
        const invDate = new Date(inv.createdAt);
        return invDate >= thisMonth && inv.paymentStatus === 'paid';
      })
      .reduce((sum, inv) => sum + Number(inv.totalAmount), 0);

    // آخر 10 فواتير
    const recentInvoices = allInvoices
      .slice(-10)
      .reverse()
      .map(inv => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        totalAmount: Number(inv.totalAmount),
        paidAmount: Number(inv.paidAmount),
        paymentStatus: inv.paymentStatus,
        createdAt: inv.createdAt,
        client: {
          name: inv.clientName,
        },
      }));

    const stats = {
      totalInvoices,
      unpaidInvoices,
      partialPaidInvoices,
      todayInvoices,
      totalRevenue,
      monthlyRevenue,
      recentInvoices,
    };

    return NextResponse.json({
      success: true,
      data: stats,
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json(
      { success: false, message: 'خطأ في جلب إحصائيات الداشبورد' },
      { status: 500 }
    );
  }
});