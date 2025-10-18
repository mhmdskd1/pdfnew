import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// Schema للفاتورة الحقيقية
const realInvoiceSchema = z.object({
  companyId: z.string().min(1, 'يجب اختيار الشركة'),
  clientId: z.string().min(1, 'يجب اختيار العميل'),
  intermediaryId: z.string().optional(),
  paymentMethodId: z.string().optional(),
  templateId: z.number().min(1).max(8, 'يجب اختيار قالب صحيح'),
  invoiceAmount: z.number().min(0.01, 'يجب إدخال مبلغ أكبر من صفر'),
  vatRate: z.union([
    z.literal(21),
    z.literal(9),
    z.literal(0),
    z.literal(-1) // فيرلخت
  ]),
  description: z.string().min(1, 'يجب إدخال وصف للخدمة'),
  ourPercentage: z.number().min(0).max(100).optional(),
  theirPercentage: z.number().min(0).max(100).optional(),
  notes: z.string().optional(),
  items: z.array(z.object({
    description: z.string(),
    quantity: z.number(),
    unitPrice: z.number(),
    vatRate: z.number(),
    total: z.number(),
  })),
});

// Mock data للفواتير الحقيقية
let mockInvoices: any[] = [];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    let filteredInvoices = mockInvoices;

    // Apply search filter
    if (search) {
      filteredInvoices = filteredInvoices.filter(invoice =>
        invoice.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
        invoice.clientName.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Calculate pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedInvoices = filteredInvoices.slice(startIndex, endIndex);

    return NextResponse.json({
      invoices: paginatedInvoices,
      pagination: {
        current_page: page,
        total_pages: Math.ceil(filteredInvoices.length / limit),
        total_items: filteredInvoices.length,
        per_page: limit,
      },
      summary: {
        total_invoices: mockInvoices.length,
        total_amount: mockInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0),
        paid_invoices: mockInvoices.filter(inv => inv.paymentStatus === 'paid').length,
        unpaid_invoices: mockInvoices.filter(inv => inv.paymentStatus === 'unpaid').length,
      },
      success: true,
    });
  } catch (error) {
    console.error('Real invoices fetch error:', error);
    return NextResponse.json(
      { error: 'خطأ في جلب بيانات الفواتير', success: false },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate invoice data
    const validatedData = realInvoiceSchema.parse(body);

    // Calculate totals
    const subtotal = validatedData.invoiceAmount;
    let vatAmount = 0;
    
    if (validatedData.vatRate === -1) {
      // فيرلخت - حساب نسبتنا من الإجمالي
      vatAmount = 0;
    } else if (validatedData.vatRate === 0) {
      // بدون ضرائب - المبلغ كاملاً للوسيط
      vatAmount = 0;
    } else {
      // حساب الضريبة العادي
      vatAmount = (subtotal * validatedData.vatRate) / 100;
    }

    const totalAmount = subtotal + vatAmount;

    // Calculate profit sharing
    let ourProfit = 0;
    let theirAmount = 0;

    if (validatedData.vatRate === -1 && validatedData.ourPercentage) {
      // فيرلخت - نسبتنا من الإجمالي
      ourProfit = (totalAmount * validatedData.ourPercentage) / 100;
      theirAmount = totalAmount - ourProfit;
    } else if (validatedData.vatRate === 0) {
      // بدون ضرائب - كل المبلغ للوسيط
      ourProfit = 0;
      theirAmount = totalAmount;
    } else {
      // الضريبة العادية - حساب النسب من القيمة المضافة
      if (validatedData.ourPercentage && validatedData.theirPercentage) {
        const availableForSharing = vatAmount;
        ourProfit = (availableForSharing * validatedData.ourPercentage) / (validatedData.ourPercentage + validatedData.theirPercentage);
        theirAmount = (availableForSharing * validatedData.theirPercentage) / (validatedData.ourPercentage + validatedData.theirPercentage);
      }
    }

    // Generate invoice number
    const invoiceNumber = `RIN-${Date.now()}`;

    // Create new invoice
    const newInvoice = {
      id: Date.now().toString(),
      invoiceNumber,
      ...validatedData,
      subtotal,
      vatAmount,
      totalAmount,
      ourProfit,
      theirAmount,
      paymentStatus: 'unpaid',
      isEmailSent: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // In a real app, save to database
    mockInvoices.push(newInvoice);

    return NextResponse.json({
      invoice: newInvoice,
      message: 'تم إنشاء الفاتورة بنجاح',
      success: true,
    }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          error: 'بيانات غير صحيحة', 
          details: error.errors,
          success: false 
        },
        { status: 400 }
      );
    }

    console.error('Real invoice creation error:', error);
    return NextResponse.json(
      { error: 'خطأ في إنشاء الفاتورة', success: false },
      { status: 500 }
    );
  }
}