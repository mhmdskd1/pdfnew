import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const updateInvoiceSchema = z.object({
  totalAmount: z.string().optional(),
  vatRate: z.string().optional(),
  description: z.string().optional(),
  notes: z.string().optional(),
});

// PUT - تعديل فاتورة حقيقية
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const validatedData = updateInvoiceSchema.parse(body);
    const invoiceId = params.id;

    // TODO: تحديث الفاتورة في قاعدة البيانات
    // const updatedInvoice = await updateInvoice(invoiceId, validatedData);

    // Mock response للآن
    return NextResponse.json({
      success: true,
      message: 'تم تعديل الفاتورة بنجاح',
      data: {
        id: invoiceId,
        ...validatedData,
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Update invoice error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: 'بيانات غير صحيحة', errors: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'خطأ في تعديل الفاتورة' },
      { status: 500 }
    );
  }
}

// PATCH - تحديث حالة الدفع
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const invoiceId = params.id;

    // TODO: تحديث حالة الدفع في قاعدة البيانات
    
    return NextResponse.json({
      success: true,
      message: 'تم تحديث حالة الفاتورة بنجاح',
      data: {
        id: invoiceId,
        ...body,
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Update invoice status error:', error);
    return NextResponse.json(
      { success: false, message: 'خطأ في تحديث حالة الفاتورة' },
      { status: 500 }
    );
  }
}