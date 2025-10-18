import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { companies, companyPaymentMethods } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { verifyAuth, hasPermission } from '@/lib/auth-middleware';
import { z } from 'zod';

interface RouteParams {
  params: {
    id: string;
  };
}

const companyUpdateSchema = z.object({
  name: z.string().min(1, 'اسم الشركة مطلوب'),
  address: z.string().min(1, 'عنوان الشركة مطلوب'),
  emailInfo: z.string().email('بريد إلكتروني غير صحيح').optional().or(z.literal('')),
  logo: z.string().optional(),
  logoPosition: z.object({
    x: z.number(),
    y: z.number(),
    width: z.number(),
    height: z.number(),
  }).optional(),
  emailConfig: z.object({
    host: z.string(),
    port: z.number(),
    user: z.string(),
    password: z.string(),
  }).optional(),
  paymentMethods: z.array(z.object({
    id: z.string().optional(),
    bankName: z.string(),
    ourIban: z.string(),
    clientId: z.string().optional(),
    clientBankName: z.string().optional(),
    clientAccountNumber: z.string().optional(),
    accountType: z.string().default('iban'),
    invoicePrefix: z.string(),
    lastInvoiceNumber: z.number().default(0),
  })).optional(),
});

// GET - جلب شركة محددة
export async function GET(request: NextRequest, { params }: RouteParams) {
  const user = await verifyAuth(request);
  
  if (!user || !hasPermission(user, 'manage_companies')) {
    return NextResponse.json(
      { success: false, message: 'ليس لديك صلاحية للوصول' },
      { status: 403 }
    );
  }

  try {
    const companyId = params.id;

    const [company] = await db
      .select()
      .from(companies)
      .where(eq(companies.id, companyId))
      .limit(1);

    if (!company || company.userId !== user.id) {
      return NextResponse.json(
        { success: false, message: 'الشركة غير موجودة' },
        { status: 404 }
      );
    }

    // جلب طرق الدفع
    const paymentMethods = await db
      .select()
      .from(companyPaymentMethods)
      .where(eq(companyPaymentMethods.companyId, company.id));

    return NextResponse.json({
      success: true,
      data: {
        ...company,
        paymentMethods,
      },
    });
  } catch (error) {
    console.error('Get company error:', error);
    return NextResponse.json(
      { success: false, message: 'خطأ في جلب البيانات' },
      { status: 500 }
    );
  }
}

// PUT - تحديث شركة
export async function PUT(request: NextRequest, { params }: RouteParams) {
  const user = await verifyAuth(request);
  
  if (!user || !hasPermission(user, 'manage_companies')) {
    return NextResponse.json(
      { success: false, message: 'ليس لديك صلاحية للوصول' },
      { status: 403 }
    );
  }

  try {
    const companyId = params.id;
    const body = await request.json();

    // التحقق من صحة البيانات
    const validatedData = companyUpdateSchema.parse(body);
    const { paymentMethods, ...companyData } = validatedData;

    // التحقق من ملكية الشركة
    const [existingCompany] = await db
      .select()
      .from(companies)
      .where(eq(companies.id, companyId))
      .limit(1);

    if (!existingCompany || existingCompany.userId !== user.id) {
      return NextResponse.json(
        { success: false, message: 'الشركة غير موجودة' },
        { status: 404 }
      );
    }

    // تحديث بيانات الشركة
    const [updatedCompany] = await db
      .update(companies)
      .set({
        ...companyData,
        updatedAt: new Date(),
      })
      .where(eq(companies.id, companyId))
      .returning();

    // تحديث طرق الدفع
    if (paymentMethods) {
      // حذف طرق الدفع الحالية
      await db
        .delete(companyPaymentMethods)
        .where(eq(companyPaymentMethods.companyId, companyId));

      // إضافة طرق الدفع الجديدة
      if (paymentMethods.length > 0) {
        await db
          .insert(companyPaymentMethods)
          .values(
            paymentMethods.map(method => {
              const { id, ...methodData } = method; // إزالة ID المؤقت
              return {
                ...methodData,
                companyId,
              };
            })
          );
      }
    }

    // جلب البيانات المحدثة
    const updatedPaymentMethods = await db
      .select()
      .from(companyPaymentMethods)
      .where(eq(companyPaymentMethods.companyId, companyId));

    return NextResponse.json({
      success: true,
      data: {
        ...updatedCompany,
        paymentMethods: updatedPaymentMethods,
      },
      message: 'تم تحديث الشركة بنجاح',
    });
  } catch (error) {
    console.error('Update company error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: 'بيانات غير صحيحة', errors: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'خطأ في تحديث الشركة' },
      { status: 500 }
    );
  }
}

// DELETE - حذف شركة
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const user = await verifyAuth(request);
  
  if (!user || !hasPermission(user, 'manage_companies')) {
    return NextResponse.json(
      { success: false, message: 'ليس لديك صلاحية للوصول' },
      { status: 403 }
    );
  }

  try {
    const companyId = params.id;

    // التحقق من ملكية الشركة
    const [existingCompany] = await db
      .select()
      .from(companies)
      .where(eq(companies.id, companyId))
      .limit(1);

    if (!existingCompany || existingCompany.userId !== user.id) {
      return NextResponse.json(
        { success: false, message: 'الشركة غير موجودة' },
        { status: 404 }
      );
    }

    // حذف طرق الدفع أولاً (cascade سيحدث تلقائياً)
    await db
      .delete(companyPaymentMethods)
      .where(eq(companyPaymentMethods.companyId, companyId));

    // حذف الشركة
    await db
      .delete(companies)
      .where(eq(companies.id, companyId));

    return NextResponse.json({
      success: true,
      message: 'تم حذف الشركة بنجاح',
    });
  } catch (error) {
    console.error('Delete company error:', error);
    return NextResponse.json(
      { success: false, message: 'خطأ في حذف الشركة' },
      { status: 500 }
    );
  }
}