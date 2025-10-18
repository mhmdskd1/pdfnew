import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// Schema for company balance
const CompanyBalanceSchema = z.object({
  id: z.string(),
  company_name: z.string(),
  total_invoices: z.number(),
  total_amount: z.number(),
  paid_amount: z.number(),
  pending_amount: z.number(),
  overdue_amount: z.number(),
  last_payment_date: z.string().optional(),
  payment_status: z.enum(['current', 'overdue', 'critical']),
  credit_limit: z.number().optional(),
  currency: z.string().default('SAR'),
});

// Mock data for company balances
const mockCompanyBalances = [
  {
    id: '1',
    company_name: 'شركة الرياض للتجارة',
    total_invoices: 15,
    total_amount: 250000,
    paid_amount: 180000,
    pending_amount: 50000,
    overdue_amount: 20000,
    last_payment_date: '2024-01-15',
    payment_status: 'current' as const,
    credit_limit: 500000,
    currency: 'SAR',
  },
  {
    id: '2',
    company_name: 'مؤسسة جدة للإنشاءات',
    total_invoices: 8,
    total_amount: 150000,
    paid_amount: 100000,
    pending_amount: 25000,
    overdue_amount: 25000,
    last_payment_date: '2023-12-20',
    payment_status: 'overdue' as const,
    credit_limit: 300000,
    currency: 'SAR',
  },
  {
    id: '3',
    company_name: 'شركة الدمام للخدمات',
    total_invoices: 22,
    total_amount: 380000,
    paid_amount: 350000,
    pending_amount: 30000,
    overdue_amount: 0,
    last_payment_date: '2024-01-18',
    payment_status: 'current' as const,
    credit_limit: 600000,
    currency: 'SAR',
  },
  {
    id: '4',
    company_name: 'مجموعة الخليج التجارية',
    total_invoices: 5,
    total_amount: 95000,
    paid_amount: 40000,
    pending_amount: 15000,
    overdue_amount: 40000,
    last_payment_date: '2023-11-10',
    payment_status: 'critical' as const,
    credit_limit: 200000,
    currency: 'SAR',
  },
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';

    let filteredBalances = mockCompanyBalances;

    // Apply search filter
    if (search) {
      filteredBalances = filteredBalances.filter(balance =>
        balance.company_name.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Apply status filter
    if (status) {
      filteredBalances = filteredBalances.filter(balance =>
        balance.payment_status === status
      );
    }

    // Calculate pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedBalances = filteredBalances.slice(startIndex, endIndex);

    // Calculate summary statistics
    const summary = {
      total_companies: filteredBalances.length,
      total_amount: filteredBalances.reduce((sum, balance) => sum + balance.total_amount, 0),
      total_paid: filteredBalances.reduce((sum, balance) => sum + balance.paid_amount, 0),
      total_pending: filteredBalances.reduce((sum, balance) => sum + balance.pending_amount, 0),
      total_overdue: filteredBalances.reduce((sum, balance) => sum + balance.overdue_amount, 0),
      current_companies: filteredBalances.filter(b => b.payment_status === 'current').length,
      overdue_companies: filteredBalances.filter(b => b.payment_status === 'overdue').length,
      critical_companies: filteredBalances.filter(b => b.payment_status === 'critical').length,
    };

    return NextResponse.json({
      balances: paginatedBalances,
      summary,
      pagination: {
        current_page: page,
        total_pages: Math.ceil(filteredBalances.length / limit),
        total_items: filteredBalances.length,
        per_page: limit,
      },
      success: true,
    });
  } catch (error) {
    console.error('Company balances fetch error:', error);
    return NextResponse.json(
      { error: 'خطأ في جلب أرصدة الشركات', success: false },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate company balance data
    const validatedData = CompanyBalanceSchema.parse(body);

    // In a real app, save to database
    const { id, ...balanceData } = validatedData;
    const newBalance = {
      id: Date.now().toString(),
      ...balanceData,
    };

    return NextResponse.json({
      balance: newBalance,
      message: 'تم إضافة رصيد الشركة بنجاح',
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

    console.error('Company balance creation error:', error);
    return NextResponse.json(
      { error: 'خطأ في إضافة رصيد الشركة', success: false },
      { status: 500 }
    );
  }
}