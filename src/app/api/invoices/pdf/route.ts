import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { pdfInvoices, companies, clients, intermediaries, companyPaymentMethods } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { requirePermission } from '@/lib/auth-middleware';
import { z } from 'zod';

const createInvoiceSchema = z.object({
  companyId: z.string().min(1, 'يجب اختيار الشركة'),
  clientId: z.string().min(1, 'يجب اختيار العميل'),
  intermediaryId: z.string().optional(),
  paymentMethodId: z.string().min(1, 'يجب اختيار طريقة الدفع'),
  templateId: z.number().min(1).max(8),
  
  invoiceAmount: z.number().min(0.01, 'مبلغ الفاتورة مطلوب'),
  vatRate: z.number().min(-1).max(100),
  vatAmount: z.number(),
  totalAmount: z.number(),
  
  commissionType: z.enum(['لنا', 'له']),
  ourPercentage: z.number().min(0).max(100).optional(),
  theirPercentage: z.number().min(0).max(100).optional(),
  ourProfit: z.number().optional(),
  theirAmount: z.number().optional(),
  
  description: z.string().min(1, 'وصف الفاتورة مطلوب'),
  notes: z.string().optional(),
  dueDate: z.string().optional(),
  
  sendEmail: z.boolean().default(false),
  emailMessage: z.string().optional(),
  
  isDraft: z.boolean().default(false),
});

// GET - جلب جميع الفواتير PDF
export const GET = requirePermission('view_invoices')(async (request, user) => {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const status = searchParams.get('status'); // paid, unpaid, partial
    const clientId = searchParams.get('clientId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let query = db
      .select({
        id: pdfInvoices.id,
        invoiceNumber: pdfInvoices.invoiceNumber,
        invoiceAmount: pdfInvoices.invoiceAmount,
        vatAmount: pdfInvoices.vatAmount,
        vatRate: pdfInvoices.vatRate,
        totalAmount: pdfInvoices.totalAmount,
        ourPercentage: pdfInvoices.ourPercentage,
        theirPercentage: pdfInvoices.theirPercentage,
        ourProfit: pdfInvoices.ourProfit,
        theirAmount: pdfInvoices.theirAmount,
        paymentStatus: pdfInvoices.paymentStatus,
        paidAmount: pdfInvoices.paidAmount,
        isEmailSent: pdfInvoices.isEmailSent,
        createdAt: pdfInvoices.createdAt,
        // معلومات الشركة
        companyName: companies.name,
        // معلومات العميل
        clientName: clients.name,
        clientEmail: clients.email,
        // معلومات الوسيط
        intermediaryName: intermediaries.name,
      })
      .from(pdfInvoices)
      .leftJoin(companies, eq(pdfInvoices.companyId, companies.id))
      .leftJoin(clients, eq(pdfInvoices.clientId, clients.id))
      .leftJoin(intermediaries, eq(pdfInvoices.intermediaryId, intermediaries.id))
      .where(eq(pdfInvoices.userId, user.id))
      .orderBy(desc(pdfInvoices.createdAt))
      .limit(limit)
      .offset(offset);

    // تطبيق الفلاتر
    if (status) {
      if (status === 'pending') {
        // الفواتير التي تحتاج لتسوية (غير مدفوعة أو جزئية)
        query = query.where(
          sql`${pdfInvoices.paymentStatus} IN ('unpaid', 'partial') AND (${pdfInvoices.invoiceData}->>'movedToArchive' IS NULL OR ${pdfInvoices.invoiceData}->>'movedToArchive' = 'false')`
        );
      } else if (status === 'archived') {
        // الفواتير المكتملة (في سجل الفواتير)
        query = query.where(
          sql`${pdfInvoices.paymentStatus} = 'paid' AND ${pdfInvoices.invoiceData}->>'movedToArchive' = 'true'`
        );
      } else {
        // فلترة عادية بحالة الدفع
        query = query.where(eq(pdfInvoices.paymentStatus, status as any));
      }
    }
    
    if (clientId) {
      query = query.where(eq(pdfInvoices.clientId, clientId));
    }
    
    if (startDate) {
      // Add date filtering logic
    }
    
    if (endDate) {
      // Add date filtering logic
    }

    const invoices = await query;

    return NextResponse.json({
      success: true,
      data: invoices,
    });
  } catch (error) {
    console.error('Get PDF invoices error:', error);
    return NextResponse.json(
      { success: false, message: 'خطأ في جلب البيانات' },
      { status: 500 }
    );
  }
});

// POST - إنشاء فاتورة PDF جديدة
export const POST = requirePermission('create_invoices')(async (request, user) => {
  try {
    const body = await request.json();
    
    // التحقق من صحة البيانات
    const validatedData = createInvoiceSchema.parse(body);

    // التحقق من صحة الشركة
    const [company] = await db
      .select()
      .from(companies)
      .where(eq(companies.id, validatedData.companyId))
      .limit(1);

    if (!company || company.userId !== user.id) {
      return NextResponse.json(
        { success: false, message: 'الشركة غير موجودة' },
        { status: 404 }
      );
    }

    // التحقق من صحة العميل
    const [client] = await db
      .select()
      .from(clients)
      .where(eq(clients.id, validatedData.clientId))
      .limit(1);

    if (!client || client.userId !== user.id) {
      return NextResponse.json(
        { success: false, message: 'العميل غير موجود' },
        { status: 404 }
      );
    }

    // التحقق من طريقة الدفع
    const [paymentMethod] = await db
      .select()
      .from(companyPaymentMethods)
      .where(eq(companyPaymentMethods.id, validatedData.paymentMethodId))
      .limit(1);

    if (!paymentMethod || paymentMethod.companyId !== validatedData.companyId) {
      return NextResponse.json(
        { success: false, message: 'طريقة الدفع غير صحيحة' },
        { status: 400 }
      );
    }

    // توليد رقم الفاتورة
    const nextInvoiceNumber = (paymentMethod.lastInvoiceNumber || 0) + 1;
    const invoiceNumber = `${paymentMethod.invoicePrefix}-${nextInvoiceNumber.toString().padStart(4, '0')}`;

    // إنشاء الفاتورة
    const [newInvoice] = await db
      .insert(pdfInvoices)
      .values({
        userId: user.id,
        companyId: validatedData.companyId,
        clientId: validatedData.clientId,
        intermediaryId: validatedData.intermediaryId || null,
        paymentMethodId: validatedData.paymentMethodId,
        invoiceNumber,
        templateId: validatedData.templateId,
        invoiceAmount: validatedData.invoiceAmount.toString(),
        vatRate: validatedData.vatRate.toString(),
        vatAmount: validatedData.vatAmount.toString(),
        totalAmount: validatedData.totalAmount.toString(),
        ourPercentage: validatedData.ourPercentage?.toString() || null,
        theirPercentage: validatedData.theirPercentage?.toString() || null,
        ourProfit: validatedData.ourProfit?.toString() || null,
        theirAmount: validatedData.theirAmount?.toString() || null,
        invoiceData: {
          description: validatedData.description,
          notes: validatedData.notes,
          dueDate: validatedData.dueDate,
          commissionType: validatedData.commissionType,
          sendEmail: validatedData.sendEmail,
          emailMessage: validatedData.emailMessage,
          isDraft: validatedData.isDraft,
        },
        paymentStatus: validatedData.isDraft ? 'unpaid' : 'unpaid',
      })
      .returning();

    // تحديث رقم آخر فاتورة في طريقة الدفع
    await db
      .update(companyPaymentMethods)
      .set({ lastInvoiceNumber: nextInvoiceNumber })
      .where(eq(companyPaymentMethods.id, validatedData.paymentMethodId));

    // إرسال البريد الإلكتروني إذا كان مطلوباً
    if (validatedData.sendEmail && !validatedData.isDraft) {
      // TODO: تنفيذ إرسال البريد الإلكتروني
      console.log('Sending email for invoice:', newInvoice.id);
    }

    return NextResponse.json({
      success: true,
      data: {
        ...newInvoice,
        company,
        client,
        paymentMethod,
      },
      message: validatedData.isDraft ? 'تم حفظ المسودة بنجاح' : 'تم إنشاء الفاتورة بنجاح',
    });
  } catch (error) {
    console.error('Create PDF invoice error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: 'بيانات غير صحيحة', errors: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'خطأ في إنشاء الفاتورة' },
      { status: 500 }
    );
  }
});