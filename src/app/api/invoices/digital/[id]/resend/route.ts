import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { digitalInvoices, companies } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { requirePermission } from '@/lib/auth-middleware';

// POST - إعادة إرسال فاتورة رقمية
export const POST = requirePermission('manage_invoices')(async (request, user, { params }) => {
  try {
    const invoiceId = params.id;

    // جلب بيانات الفاتورة الرقمية من قاعدة البيانات
    const [digitalInvoice] = await db
      .select({
        invoice: digitalInvoices,
        company: companies,
      })
      .from(digitalInvoices)
      .leftJoin(companies, eq(digitalInvoices.userId, companies.userId))
      .where(eq(digitalInvoices.id, invoiceId))
      .limit(1);

    if (!digitalInvoice || digitalInvoice.invoice.userId !== user.id) {
      return NextResponse.json(
        { success: false, message: 'الفاتورة الرقمية غير موجودة' },
        { status: 404 }
      );
    }

    // جلب بيانات الشركة الأولى للمستخدم كـ fallback
    if (!digitalInvoice.company) {
      const [userCompany] = await db
        .select()
        .from(companies)
        .where(eq(companies.userId, user.id))
        .limit(1);

      if (!userCompany) {
        return NextResponse.json(
          { success: false, message: 'لا توجد بيانات شركة للمستخدم' },
          { status: 400 }
        );
      }

      digitalInvoice.company = userCompany;
    }

    // التحقق من وجود إعدادات البريد الإلكتروني للشركة
    if (!digitalInvoice.company?.emailConfig) {
      return NextResponse.json(
        { success: false, message: 'إعدادات البريد الإلكتروني للشركة غير مكونة' },
        { status: 400 }
      );
    }

    // إنشاء تقرير الفاتورة الرقمية
    const invoiceReport = {
      invoiceId: digitalInvoice.invoice.id,
      invoiceAmount: digitalInvoice.invoice.invoiceAmount,
      vatRate: digitalInvoice.invoice.vatRate,
      vatAmount: digitalInvoice.invoice.vatAmount,
      totalAmount: digitalInvoice.invoice.totalAmount,
      amountWithoutVat: digitalInvoice.invoice.amountWithoutVat,
      distributionData: digitalInvoice.invoice.distributionData,
      isPaid: digitalInvoice.invoice.isPaid,
      createdAt: digitalInvoice.invoice.createdAt,
      reportGeneratedAt: new Date().toISOString(),
    };

    // محاكاة إرسال تقرير الفاتورة الرقمية بالإيميل
    // في التطبيق الفعلي، ستحتاج إلى:
    // 1. توليد تقرير PDF أو JSON للفاتورة الرقمية
    // 2. إرسال البريد باستخدام إعدادات SMTP للشركة
    // 3. إرفاق التقرير بالبريد
    
    console.log('Resending digital invoice report:', {
      invoiceId,
      companyName: digitalInvoice.company.name,
      totalAmount: digitalInvoice.invoice.totalAmount,
      reportData: invoiceReport,
    });

    // تحديث آخر تاريخ إرسال في بيانات الفاتورة
    const currentDate = new Date().toISOString();
    await db
      .update(digitalInvoices)
      .set({
        updatedAt: new Date(),
      })
      .where(eq(digitalInvoices.id, invoiceId));

    return NextResponse.json({
      success: true,
      message: 'تم إعادة إرسال الفاتورة الرقمية بنجاح',
      data: {
        invoiceId,
        resentAt: currentDate,
        reportData: invoiceReport,
        status: 'sent',
        type: 'digital'
      }
    });
  } catch (error) {
    console.error('Resend digital invoice error:', error);
    return NextResponse.json(
      { success: false, message: 'خطأ في إعادة إرسال الفاتورة الرقمية' },
      { status: 500 }
    );
  }
});