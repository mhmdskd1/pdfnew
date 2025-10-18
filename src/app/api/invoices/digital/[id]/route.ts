import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const updateDigitalInvoiceSchema = z.object({
  invoiceAmount: z.number().optional(),
  vatRate: z.number().optional(),
  distributionData: z.object({
    mainIntermediary: z.object({
      id: z.string(),
      name: z.string(),
      percentage: z.number(),
      amount: z.number(),
    }).nullable().optional(),
    ourShare: z.object({
      percentage: z.number(),
      amount: z.number(),
    }).optional(),
    additionalIntermediaries: z.array(z.object({
      id: z.string(),
      name: z.string(),
      percentage: z.number(),
      amount: z.number(),
    })).optional(),
  }).optional(),
});

// PUT - تعديل فاتورة رقمية
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const validatedData = updateDigitalInvoiceSchema.parse(body);
    const invoiceId = params.id;

    // TODO: تحديث الفاتورة الرقمية في قاعدة البيانات
    // const updatedInvoice = await updateDigitalInvoice(invoiceId, validatedData);

    // Recalculate amounts if invoice amount or VAT changed
    let calculatedData = { ...validatedData };
    if (validatedData.invoiceAmount || validatedData.vatRate) {
      const invoiceAmount = validatedData.invoiceAmount || parseFloat(body.invoiceAmount);
      const vatRate = validatedData.vatRate || 21;
      
      const vatAmount = invoiceAmount * (vatRate / 100);
      const totalAmount = invoiceAmount + vatAmount;
      const amountWithoutVat = invoiceAmount;

      calculatedData = {
        ...validatedData,
        vatAmount,
        totalAmount,
        amountWithoutVat,
      };
    }

    // Mock response للآن
    return NextResponse.json({
      success: true,
      message: 'تم تعديل الفاتورة الرقمية بنجاح',
      data: {
        id: invoiceId,
        ...calculatedData,
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Update digital invoice error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: 'بيانات غير صحيحة', errors: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'خطأ في تعديل الفاتورة الرقمية' },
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
    // await updateDigitalInvoiceStatus(invoiceId, body.isPaid);

    return NextResponse.json({
      success: true,
      message: 'تم تحديث حالة الفاتورة الرقمية بنجاح',
      data: {
        id: invoiceId,
        ...body,
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Update digital invoice status error:', error);
    return NextResponse.json(
      { success: false, message: 'خطأ في تحديث حالة الفاتورة الرقمية' },
      { status: 500 }
    );
  }
}