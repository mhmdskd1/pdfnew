import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// Enhanced schema for company validation
const CompanySchema = z.object({
  name: z.string().min(1, "اسم الشركة مطلوب"),
  address: z.string().min(1, "عنوان الشركة مطلوب"),
  logo: z.string().optional(),
  email: z.string().email("البريد الإلكتروني غير صحيح"),
  phone: z.string().optional(),
  email_config: z.object({
    smtp_host: z.string(),
    smtp_port: z.number(),
    smtp_username: z.string(),
    smtp_password: z.string(),
    from_name: z.string(),
    from_email: z.string().email(),
  }).optional(),
  payment_methods: z.array(z.object({
    // بيانات البنك الخاص بشركتنا
    our_bank_name: z.string().min(1, "اسم البنك مطلوب"),
    our_account_number: z.string().min(1, "رقم الحساب مطلوب"),
    our_account_type: z.enum(['iban', 'swift', 'bic']),
    // بيانات البنك الخاص بالعميل
    client_bank_name: z.string().optional(),
    client_account_number: z.string().optional(),
    client_account_type: z.enum(['iban', 'swift', 'bic']),
    // ربط العميل
    client_name: z.string().optional(),
    client_id: z.string(),
    // ترقيم الفواتير
    invoice_prefix: z.string().min(1, "بادئة الفاتورة مطلوبة"),
    next_invoice_number: z.number().min(1),
  })).min(1, "طريقة دفع واحدة على الأقل مطلوبة"),
});

// Enhanced mock data for companies
const mockCompanies = [
  {
    id: '1',
    name: 'شركة النور للتجارة',
    address: 'شارع الملك فهد، الرياض 12345، المملكة العربية السعودية',
    logo: '/logos/company1.png',
    email: 'info@alnoor-trading.com',
    phone: '+966-11-234-5678',
    email_config: {
      smtp_host: 'smtp.gmail.com',
      smtp_port: 587,
      smtp_username: 'info@alnoor-trading.com',
      smtp_password: '****',
      from_name: 'شركة النور للتجارة',
      from_email: 'info@alnoor-trading.com',
    },
    payment_methods: [
      {
        id: 'pm1',
        // بيانات البنك الخاص بشركتنا
        our_bank_name: 'البنك الأهلي السعودي',
        our_account_number: 'SA0380000000608010167519',
        our_account_type: 'iban',
        // بيانات البنك الخاص بالعميل
        client_bank_name: 'ABN AMRO Bank',
        client_account_number: 'NL91ABNA0417164300',
        client_account_type: 'iban',
        // ربط العميل
        client_name: 'شركة أمستردام للتجارة',
        client_id: '1',
        // ترقيم الفواتير
        invoice_prefix: 'AL-NL',
        next_invoice_number: 1001,
      },
      {
        id: 'pm2',
        our_bank_name: 'بنك الرياض',
        our_account_number: 'SA1520000001234567890123',
        our_account_type: 'iban',
        client_bank_name: 'ING Bank',
        client_account_number: 'NL91INGB0002445588',
        client_account_type: 'iban',
        client_name: 'مؤسسة روتردام للشحن',
        client_id: '2',
        invoice_prefix: 'AL-RT',
        next_invoice_number: 2001,
      },
    ],
    created_at: '2024-01-15',
    status: 'active',
  },
  {
    id: '2',
    name: 'مؤسسة الخليج للخدمات',
    address: 'شارع التحلية، جدة 21433، المملكة العربية السعودية',
    logo: '/logos/company2.png',
    email: 'contact@gulf-services.com',
    phone: '+966-12-987-6543',
    payment_methods: [
      {
        id: 'pm3',
        our_bank_name: 'بنك ساب',
        our_account_number: 'SA4420000012345678901234',
        our_account_type: 'iban',
        client_bank_name: 'Emirates NBD',
        client_account_number: 'AE070331234567890123456',
        client_account_type: 'iban',
        client_name: 'شركة دبي للاستيراد والتصدير',
        client_id: '3',
        invoice_prefix: 'GS-DXB',
        next_invoice_number: 3001,
      },
    ],
    created_at: '2024-01-10',
    status: 'active',
  },
];

// Auto-increment invoice numbers function
const incrementInvoiceNumber = async (companyId: string, paymentMethodId: string) => {
  // في التطبيق الحقيقي، هذا سيحديث قاعدة البيانات
  const company = mockCompanies.find(c => c.id === companyId);
  if (company) {
    const paymentMethod = company.payment_methods.find(pm => pm.id === paymentMethodId);
    if (paymentMethod) {
      paymentMethod.next_invoice_number += 1;
      return paymentMethod.next_invoice_number - 1; // Return the used number
    }
  }
  return null;
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    let filteredCompanies = mockCompanies;

    // Apply search filter
    if (search) {
      filteredCompanies = filteredCompanies.filter(company =>
        company.name.toLowerCase().includes(search.toLowerCase()) ||
        company.email.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Calculate pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedCompanies = filteredCompanies.slice(startIndex, endIndex);

    return NextResponse.json({
      success: true,
      companies: paginatedCompanies,
      pagination: {
        page,
        limit,
        total: filteredCompanies.length,
        totalPages: Math.ceil(filteredCompanies.length / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching companies:', error);
    return NextResponse.json(
      { success: false, error: 'خطأ في جلب بيانات الشركات' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = CompanySchema.parse(body);

    // Generate new company ID
    const newId = (mockCompanies.length + 1).toString();

    // Create new company with enhanced features
    const newCompany = {
      id: newId,
      name: validatedData.name,
      address: validatedData.address,
      logo: validatedData.logo || '', // تعيين قيمة افتراضية فارغة
      email: validatedData.email,
      phone: validatedData.phone || '', // تعيين قيمة افتراضية فارغة
      email_config: validatedData.email_config,
      payment_methods: validatedData.payment_methods.map((pm, index) => ({
        id: `pm_${newId}_${index + 1}`,
        ...pm,
      })),
      created_at: new Date().toISOString(),
      status: 'active' as const,
    };

    mockCompanies.push(newCompany as any);

    return NextResponse.json({
      success: true,
      company: newCompany,
      message: 'تم إنشاء الشركة بنجاح مع جميع الميزات المحسنة',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
        { status: 400 }
      );
    }

    console.error('Error creating company:', error);
    return NextResponse.json(
      { success: false, error: 'خطأ في إنشاء الشركة' },
      { status: 500 }
    );
  }
}

// Enhanced API endpoint for auto-incrementing invoice numbers
export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'increment-invoice') {
      const { companyId, paymentMethodId } = await request.json();
      const usedNumber = await incrementInvoiceNumber(companyId, paymentMethodId);
      
      if (usedNumber !== null) {
        return NextResponse.json({
          success: true,
          usedInvoiceNumber: usedNumber,
          message: 'تم تحديث رقم الفاتورة تلقائياً',
        });
      } else {
        return NextResponse.json(
          { success: false, error: 'لم يتم العثور على طريقة الدفع' },
          { status: 404 }
        );
      }
    }

    return NextResponse.json(
      { success: false, error: 'إجراء غير مدعوم' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error in PATCH operation:', error);
    return NextResponse.json(
      { success: false, error: 'خطأ في العملية' },
      { status: 500 }
    );
  }
}