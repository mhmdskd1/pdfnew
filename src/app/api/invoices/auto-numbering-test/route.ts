import { NextRequest, NextResponse } from 'next/server';

// تطبيق تجريبي لاختبار النظام التلقائي لتحديث أرقام الفواتير

interface InvoiceTestRequest {
  companyId: string;
  clientId: string;
  paymentMethodId?: string;
  testMode?: boolean;
}

// محاكاة بيانات الشركات والعملاء
const mockData = {
  companies: [
    {
      id: '1',
      name: 'شركة النور للتجارة',
      payment_methods: [
        {
          id: 'pm1',
          our_bank_name: 'البنك الأهلي السعودي',
          our_account_number: 'SA0380000000608010167519',
          client_id: '1',
          client_name: 'شركة أمستردام للتجارة',
          invoice_prefix: 'AL-NL',
          next_invoice_number: 1001,
        },
        {
          id: 'pm2',
          our_bank_name: 'بنك الرياض',
          our_account_number: 'SA1520000001234567890123',
          client_id: '2',
          client_name: 'مؤسسة روتردام للشحن',
          invoice_prefix: 'AL-RT',
          next_invoice_number: 2001,
        }
      ]
    }
  ],
  clients: [
    { id: '1', name: 'شركة أمستردام للتجارة' },
    { id: '2', name: 'مؤسسة روتردام للشحن' }
  ]
};

// دالة للعثور على طريقة الدفع المناسبة للعميل
const findPaymentMethodForClient = (companyId: string, clientId: string) => {
  const company = mockData.companies.find(c => c.id === companyId);
  if (!company) return null;
  
  return company.payment_methods.find(pm => pm.client_id === clientId);
};

// دالة لتحديث رقم الفاتورة
const incrementInvoiceNumber = (companyId: string, paymentMethodId: string) => {
  const company = mockData.companies.find(c => c.id === companyId);
  if (!company) return null;
  
  const paymentMethod = company.payment_methods.find(pm => pm.id === paymentMethodId);
  if (!paymentMethod) return null;
  
  const currentNumber = paymentMethod.next_invoice_number;
  paymentMethod.next_invoice_number += 1;
  
  return {
    usedNumber: currentNumber,
    nextNumber: paymentMethod.next_invoice_number,
    invoiceNumber: `${paymentMethod.invoice_prefix}${currentNumber.toString().padStart(4, '0')}`
  };
};

export async function POST(request: NextRequest) {
  try {
    const { companyId, clientId, paymentMethodId, testMode = false }: InvoiceTestRequest = await request.json();

    // التحقق من البيانات المطلوبة
    if (!companyId || !clientId) {
      return NextResponse.json(
        { success: false, error: 'معرف الشركة والعميل مطلوبان' },
        { status: 400 }
      );
    }

    // العثور على طريقة الدفع المناسبة
    let selectedPaymentMethod;
    if (paymentMethodId) {
      // استخدام طريقة دفع محددة
      const company = mockData.companies.find(c => c.id === companyId);
      selectedPaymentMethod = company?.payment_methods.find(pm => pm.id === paymentMethodId);
    } else {
      // البحث التلقائي عن طريقة الدفع المناسبة للعميل
      selectedPaymentMethod = findPaymentMethodForClient(companyId, clientId);
    }

    if (!selectedPaymentMethod) {
      return NextResponse.json(
        { success: false, error: 'لم يتم العثور على طريقة دفع مناسبة للعميل المحدد' },
        { status: 404 }
      );
    }

    // في وضع الاختبار، لا نحدث الرقم فعلياً
    if (testMode) {
      const nextInvoiceNumber = `${selectedPaymentMethod.invoice_prefix}${selectedPaymentMethod.next_invoice_number.toString().padStart(4, '0')}`;
      
      return NextResponse.json({
        success: true,
        testMode: true,
        message: 'معاينة رقم الفاتورة القادم',
        paymentMethod: {
          id: selectedPaymentMethod.id,
          bank: selectedPaymentMethod.our_bank_name,
          account: selectedPaymentMethod.our_account_number,
          client: selectedPaymentMethod.client_name,
          prefix: selectedPaymentMethod.invoice_prefix,
          currentNumber: selectedPaymentMethod.next_invoice_number,
          nextInvoiceNumber: nextInvoiceNumber,
        }
      });
    }

    // تحديث رقم الفاتورة فعلياً
    const invoiceResult = incrementInvoiceNumber(companyId, selectedPaymentMethod.id);
    
    if (!invoiceResult) {
      return NextResponse.json(
        { success: false, error: 'فشل في تحديث رقم الفاتورة' },
        { status: 500 }
      );
    }

    // محاكاة إنشاء الفاتورة
    const invoice = {
      id: `inv_${Date.now()}`,
      invoiceNumber: invoiceResult.invoiceNumber,
      companyId,
      clientId,
      paymentMethodId: selectedPaymentMethod.id,
      createdAt: new Date().toISOString(),
      status: 'created',
      autoIncremented: true,
    };

    return NextResponse.json({
      success: true,
      message: 'تم إنشاء الفاتورة بنجاح مع التحديث التلقائي لرقم الفاتورة',
      invoice,
      invoiceNumbering: {
        usedNumber: invoiceResult.usedNumber,
        nextAvailableNumber: invoiceResult.nextNumber,
        prefix: selectedPaymentMethod.invoice_prefix,
        generatedInvoiceNumber: invoiceResult.invoiceNumber,
      },
      paymentMethod: {
        id: selectedPaymentMethod.id,
        ourBank: selectedPaymentMethod.our_bank_name,
        ourAccount: selectedPaymentMethod.our_account_number,
        clientName: selectedPaymentMethod.client_name,
      },
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Error in invoice auto-numbering test:', error);
    return NextResponse.json(
      { success: false, error: 'خطأ في اختبار النظام التلقائي للفواتير' },
      { status: 500 }
    );
  }
}

// GET endpoint لعرض حالة أرقام الفواتير
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');

    if (!companyId) {
      return NextResponse.json(
        { success: false, error: 'معرف الشركة مطلوب' },
        { status: 400 }
      );
    }

    const company = mockData.companies.find(c => c.id === companyId);
    if (!company) {
      return NextResponse.json(
        { success: false, error: 'الشركة غير موجودة' },
        { status: 404 }
      );
    }

    // إعداد تقرير حالة أرقام الفواتير
    const invoiceNumberingStatus = company.payment_methods.map(pm => {
      const nextInvoiceNumber = `${pm.invoice_prefix}${pm.next_invoice_number.toString().padStart(4, '0')}`;
      const client = mockData.clients.find(c => c.id === pm.client_id);
      
      return {
        paymentMethodId: pm.id,
        bankName: pm.our_bank_name,
        accountNumber: pm.our_account_number,
        clientId: pm.client_id,
        clientName: client?.name || 'غير محدد',
        invoicePrefix: pm.invoice_prefix,
        nextInvoiceNumber: pm.next_invoice_number,
        formattedNextNumber: nextInvoiceNumber,
        isReady: !!pm.client_id,
      };
    });

    return NextResponse.json({
      success: true,
      companyId,
      companyName: company.name,
      totalPaymentMethods: company.payment_methods.length,
      activePaymentMethods: company.payment_methods.filter(pm => pm.client_id).length,
      invoiceNumberingStatus,
      generatedAt: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Error getting invoice numbering status:', error);
    return NextResponse.json(
      { success: false, error: 'خطأ في جلب حالة أرقام الفواتير' },
      { status: 500 }
    );
  }
}