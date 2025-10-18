import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { pdfInvoices } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { requirePermission } from '@/lib/auth-middleware';
import { z } from 'zod';

const updateInvoiceSchema = z.object({
  invoiceAmount: z.number().min(0.01, 'مبلغ الفاتورة مطلوب').optional(),
  vatRate: z.number().min(-1).max(100).optional(),
  ourPercentage: z.number().min(0).max(100).optional(),
  theirPercentage: z.number().min(0).max(100).optional(),
  description: z.string().min(1).optional(),
  notes: z.string().optional(),
});

// PUT - تحديث فاتورة PDF
export const PUT = requirePermission('edit_invoices')(async (request, user, { params }) => {
  try {
    const { id } = params;
    const body = await request.json();
    
    // التحقق من صحة البيانات
    const validatedData = updateInvoiceSchema.parse(body);

    // التحقق من وجود الفاتورة
    const [invoice] = await db
      .select()
      .from(pdfInvoices)
      .where(eq(pdfInvoices.id, id))
      .limit(1);

    if (!invoice || invoice.userId !== user.id) {
      return NextResponse.json(
        { success: false, message: 'الفاتورة غير موجودة' },
        { status: 404 }
      );
    }

    // التحقق من إمكانية التعديل (لا يمكن التعديل بعد أي دفعة - حتى لو جزئية)
    const paidAmount = parseFloat(invoice.paidAmount || '0');
    if (paidAmount > 0) {
      return NextResponse.json(
        { 
          success: false, 
          message: `لا يمكن تعديل الفاتورة بعد تسجيل أي دفعة. تم دفع ${paidAmount}€ من هذه الفاتورة`,
          paidAmount 
        },
        { status: 400 }
      );
    }

    // حساب القيم الجديدة إذا تم تغيير المبلغ أو الضريبة
    let updateData: any = {};
    
    if (validatedData.invoiceAmount || validatedData.vatRate !== undefined) {
      const newInvoiceAmount = validatedData.invoiceAmount || parseFloat(invoice.invoiceAmount);
      const newVatRate = validatedData.vatRate !== undefined ? validatedData.vatRate : parseFloat(invoice.vatRate);
      const newOurPercentage = validatedData.ourPercentage !== undefined ? validatedData.ourPercentage : parseFloat(invoice.ourPercentage || '0');
      const newTheirPercentage = validatedData.theirPercentage !== undefined ? validatedData.theirPercentage : parseFloat(invoice.theirPercentage || '0');

      // إعادة حساب القيم
      let vatAmount = 0;
      let totalAmount = 0;
      let ourProfit = 0;
      let theirAmount = 0;

      if (newVatRate === -1) {
        // فيرلخت - لا توجد ضريبة، التوزيع من الإجمالي
        vatAmount = 0;
        totalAmount = newInvoiceAmount;
        if (newOurPercentage && newTheirPercentage) {
          ourProfit = (totalAmount * newOurPercentage) / 100;
          theirAmount = totalAmount - ourProfit;
        }
      } else if (newVatRate === 0) {
        // بدون ضريبة - كل المبلغ للوسيط
        vatAmount = 0;
        totalAmount = newInvoiceAmount;
        ourProfit = 0;
        theirAmount = totalAmount;
      } else {
        // ضريبة عادية
        vatAmount = (newInvoiceAmount * newVatRate) / 100;
        totalAmount = newInvoiceAmount + vatAmount;
        
        if (newOurPercentage && newTheirPercentage) {
          const totalPercentage = newOurPercentage + newTheirPercentage;
          ourProfit = (vatAmount * newOurPercentage) / totalPercentage;
          theirAmount = (vatAmount * newTheirPercentage) / totalPercentage;
        }
      }

      updateData = {
        invoiceAmount: newInvoiceAmount.toString(),
        vatRate: newVatRate.toString(),
        vatAmount: vatAmount.toString(),
        totalAmount: totalAmount.toString(),
        ourPercentage: newOurPercentage?.toString() || null,
        theirPercentage: newTheirPercentage?.toString() || null,
        ourProfit: ourProfit.toString(),
        theirAmount: theirAmount.toString(),
      };
    }

    // تحديث الحقول الأخرى
    if (validatedData.ourPercentage !== undefined) {
      updateData.ourPercentage = validatedData.ourPercentage.toString();
    }
    if (validatedData.theirPercentage !== undefined) {
      updateData.theirPercentage = validatedData.theirPercentage.toString();
    }

    // تحديث البيانات الإضافية في invoiceData
    if (validatedData.description || validatedData.notes) {
      const currentInvoiceData = invoice.invoiceData || {};
      updateData.invoiceData = {
        ...currentInvoiceData,
        ...(validatedData.description && { description: validatedData.description }),
        ...(validatedData.notes && { notes: validatedData.notes }),
        lastModified: new Date().toISOString(),
      };
    }

    // تحديث الفاتورة
    const [updatedInvoice] = await db
      .update(pdfInvoices)
      .set({
        ...updateData,
        updatedAt: new Date(),
      })
      .where(eq(pdfInvoices.id, id))
      .returning();

    return NextResponse.json({
      success: true,
      data: updatedInvoice,
      message: 'تم تحديث الفاتورة بنجاح',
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
      { success: false, message: 'خطأ في تحديث الفاتورة' },
      { status: 500 }
    );
  }
});

// DELETE - حذف فاتورة PDF
export const DELETE = requirePermission('delete_invoices')(async (request, user, { params }) => {
  try {
    const { id } = params;

    // التحقق من وجود الفاتورة
    const [invoice] = await db
      .select()
      .from(pdfInvoices)
      .where(eq(pdfInvoices.id, id))
      .limit(1);

    if (!invoice || invoice.userId !== user.id) {
      return NextResponse.json(
        { success: false, message: 'الفاتورة غير موجودة' },
        { status: 404 }
      );
    }

    // التحقق من إمكانية الحذف (لا يوجد دفعات)
    if (parseFloat(invoice.paidAmount || '0') > 0) {
      return NextResponse.json(
        { success: false, message: 'لا يمكن حذف فاتورة تم دفع مبالغ لها' },
        { status: 400 }
      );
    }

    // حذف الفاتورة
    await db
      .delete(pdfInvoices)
      .where(eq(pdfInvoices.id, id));

    return NextResponse.json({
      success: true,
      message: 'تم حذف الفاتورة بنجاح',
    });
  } catch (error) {
    console.error('Delete invoice error:', error);
    return NextResponse.json(
      { success: false, message: 'خطأ في حذف الفاتورة' },
      { status: 500 }
    );
  }
});