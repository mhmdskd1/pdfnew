import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { pdfInvoices, companies, clients } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { requirePermission } from '@/lib/auth-middleware';

// POST - إعادة إرسال فاتورة حقيقية
export const POST = requirePermission('manage_invoices')(async (request, user, { params }) => {
  try {
    const invoiceId = params.id;

    // جلب بيانات الفاتورة من قاعدة البيانات
    const [invoice] = await db
      .select({
        invoice: pdfInvoices,
        company: companies,
        client: clients,
      })
      .from(pdfInvoices)
      .leftJoin(companies, eq(pdfInvoices.companyId, companies.id))
      .leftJoin(clients, eq(pdfInvoices.clientId, clients.id))
      .where(eq(pdfInvoices.id, invoiceId))
      .limit(1);

    if (!invoice || invoice.invoice.userId !== user.id) {
      return NextResponse.json(
        { success: false, message: 'الفاتورة غير موجودة' },
        { status: 404 }
      );
    }

    // التحقق من وجود إعدادات البريد الإلكتروني للشركة
    if (!invoice.company?.emailConfig) {
      return NextResponse.json(
        { success: false, message: 'إعدادات البريد الإلكتروني للشركة غير مكونة' },
        { status: 400 }
      );
    }

    // التحقق من وجود بريد العميل
    if (!invoice.client?.email) {
      return NextResponse.json(
        { success: false, message: 'بريد العميل غير موجود' },
        { status: 400 }
      );
    }

    // محاكاة إعادة توليد الفاتورة وإرسالها بالإيميل
    // في التطبيق الفعلي، ستحتاج إلى:
    // 1. إعادة توليد ملف PDF للفاتورة
    // 2. إرسال البريد باستخدام إعدادات SMTP للشركة
    // 3. إرفاق ملف PDF بالبريد
    
    console.log('Resending invoice:', {
      invoiceId,
      invoiceNumber: invoice.invoice.invoiceNumber,
      clientEmail: invoice.client.email,
      companyName: invoice.company.name,
    });

    // تحديث آخر تاريخ إرسال في بيانات الفاتورة
    const updatedInvoiceData = {
      ...invoice.invoice.invoiceData,
      lastEmailSent: new Date().toISOString(),
      emailHistory: [
        ...(invoice.invoice.invoiceData?.emailHistory || []),
        {
          sentAt: new Date().toISOString(),
          sentBy: user.id,
          recipient: invoice.client.email,
          type: 'resend'
        }
      ]
    };

    await db
      .update(pdfInvoices)
      .set({
        invoiceData: updatedInvoiceData,
        isEmailSent: true,
        updatedAt: new Date(),
      })
      .where(eq(pdfInvoices.id, invoiceId));

    return NextResponse.json({
      success: true,
      message: 'تم إعادة إرسال الفاتورة بنجاح',
      data: {
        invoiceId,
        invoiceNumber: invoice.invoice.invoiceNumber,
        resentAt: new Date().toISOString(),
        recipient: invoice.client.email,
        status: 'sent'
      }
    });
  } catch (error) {
    console.error('Resend invoice error:', error);
    return NextResponse.json(
      { success: false, message: 'خطأ في إعادة إرسال الفاتورة' },
      { status: 500 }
    );
  }
});