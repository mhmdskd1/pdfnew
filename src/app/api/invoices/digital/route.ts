import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { digitalInvoices, intermediaries } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { requirePermission } from '@/lib/auth-middleware';
import { z } from 'zod';

const createDigitalInvoiceSchema = z.object({
  invoiceAmount: z.number().min(0.01, 'مبلغ الفاتورة مطلوب'),
  vatRate: z.number().min(-1).max(100),
  vatAmount: z.number(),
  totalAmount: z.number(),
  amountWithoutVat: z.number(),
  
  mainIntermediary: z.object({
    id: z.string(),
    name: z.string(),
    percentage: z.number(),
    amount: z.number(),
  }).nullable(),
  
  ourShare: z.object({
    percentage: z.number(),
    amount: z.number(),
  }),
  
  additionalIntermediaries: z.array(z.object({
    id: z.string(),
    intermediaryId: z.string(),
    intermediaryName: z.string(),
    percentage: z.number(),
    amount: z.number(),
  })),
  
  isPaid: z.boolean().default(false),
});

// GET - جلب جميع الفواتير الرقمية
export const GET = requirePermission('view_invoices')(async (request, user) => {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const isPaid = searchParams.get('isPaid');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let query = db
      .select({
        id: digitalInvoices.id,
        invoiceAmount: digitalInvoices.invoiceAmount,
        vatRate: digitalInvoices.vatRate,
        vatAmount: digitalInvoices.vatAmount,
        totalAmount: digitalInvoices.totalAmount,
        amountWithoutVat: digitalInvoices.amountWithoutVat,
        distributionData: digitalInvoices.distributionData,
        isPaid: digitalInvoices.isPaid,
        createdAt: digitalInvoices.createdAt,
        updatedAt: digitalInvoices.updatedAt,
      })
      .from(digitalInvoices)
      .where(eq(digitalInvoices.userId, user.id))
      .orderBy(desc(digitalInvoices.createdAt))
      .limit(limit)
      .offset(offset);

    // تطبيق الفلاتر
    if (isPaid !== null) {
      query = query.where(eq(digitalInvoices.isPaid, isPaid === 'true'));
    }
    
    // TODO: إضافة فلاتر التاريخ

    const invoices = await query;

    return NextResponse.json({
      success: true,
      data: invoices,
    });
  } catch (error) {
    console.error('Get digital invoices error:', error);
    return NextResponse.json(
      { success: false, message: 'خطأ في جلب البيانات' },
      { status: 500 }
    );
  }
});

// POST - إنشاء فاتورة رقمية جديدة
export const POST = requirePermission('create_invoices')(async (request, user) => {
  try {
    const body = await request.json();
    
    // التحقق من صحة البيانات
    const validatedData = createDigitalInvoiceSchema.parse(body);

    // التحقق من صحة مجموع النسب
    const totalPercentage = 
      (validatedData.mainIntermediary?.percentage || 0) +
      validatedData.additionalIntermediaries.reduce((sum, item) => sum + item.percentage, 0);
    
    if (totalPercentage > 100) {
      return NextResponse.json(
        { success: false, message: 'مجموع النسب يتجاوز 100%' },
        { status: 400 }
      );
    }

    // التحقق من وجود الوسطاء
    const allIntermediaryIds = [
      validatedData.mainIntermediary?.id,
      ...validatedData.additionalIntermediaries.map(item => item.intermediaryId)
    ].filter(Boolean);

    if (allIntermediaryIds.length > 0) {
      const existingIntermediaries = await db
        .select({ id: intermediaries.id })
        .from(intermediaries)
        .where(eq(intermediaries.userId, user.id));
      
      const existingIds = existingIntermediaries.map(i => i.id);
      const invalidIds = allIntermediaryIds.filter(id => !existingIds.includes(id as string));
      
      if (invalidIds.length > 0) {
        return NextResponse.json(
          { success: false, message: 'بعض الوسطاء غير موجودين' },
          { status: 400 }
        );
      }
    }

    // إعداد بيانات التوزيع
    const distributionData = {
      mainIntermediary: validatedData.mainIntermediary,
      ourShare: validatedData.ourShare,
      additionalIntermediaries: validatedData.additionalIntermediaries.map(item => ({
        id: item.intermediaryId,
        name: item.intermediaryName,
        percentage: item.percentage,
        amount: item.amount,
      })),
    };

    // إنشاء الفاتورة الرقمية
    const [newInvoice] = await db
      .insert(digitalInvoices)
      .values({
        userId: user.id,
        invoiceAmount: validatedData.invoiceAmount.toString(),
        vatRate: validatedData.vatRate.toString(),
        vatAmount: validatedData.vatAmount.toString(),
        totalAmount: validatedData.totalAmount.toString(),
        amountWithoutVat: validatedData.amountWithoutVat.toString(),
        distributionData,
        isPaid: validatedData.isPaid,
      })
      .returning();

    return NextResponse.json({
      success: true,
      data: newInvoice,
      message: 'تم حفظ الفاتورة الرقمية بنجاح',
    });
  } catch (error) {
    console.error('Create digital invoice error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: 'بيانات غير صحيحة', errors: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'خطأ في حفظ الفاتورة الرقمية' },
      { status: 500 }
    );
  }
});