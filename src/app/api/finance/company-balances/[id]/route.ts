import { NextRequest, NextResponse } from 'next/server';

// Mock detailed company balance data
const mockCompanyBalanceDetails = {
  '1': {
    id: '1',
    company_name: 'شركة الرياض للتجارة',
    company_info: {
      tax_number: '123456789',
      email: 'info@riyadh-trade.com',
      phone: '+966-11-234-5678',
      address: 'شارع الملك فهد، الرياض',
    },
    financial_summary: {
      total_invoices: 15,
      total_amount: 250000,
      paid_amount: 180000,
      pending_amount: 50000,
      overdue_amount: 20000,
      credit_limit: 500000,
      available_credit: 250000,
      currency: 'SAR',
    },
    payment_history: [
      {
        id: 'payment_1',
        invoice_number: 'INV-001',
        amount: 15000,
        payment_date: '2024-01-15',
        payment_method: 'تحويل بنكي',
        status: 'completed',
      },
      {
        id: 'payment_2',
        invoice_number: 'INV-002',
        amount: 25000,
        payment_date: '2024-01-10',
        payment_method: 'شيك',
        status: 'completed',
      },
      {
        id: 'payment_3',
        invoice_number: 'INV-003',
        amount: 18000,
        payment_date: '2024-01-08',
        payment_method: 'كاش',
        status: 'completed',
      },
    ],
    outstanding_invoices: [
      {
        id: 'inv_pending_1',
        invoice_number: 'INV-010',
        amount: 30000,
        due_date: '2024-02-15',
        days_overdue: 0,
        status: 'pending',
      },
      {
        id: 'inv_pending_2',
        invoice_number: 'INV-008',
        amount: 20000,
        due_date: '2024-01-20',
        days_overdue: 15,
        status: 'overdue',
      },
    ],
    aging_analysis: {
      current: 30000,  // 0-30 days
      days_31_60: 20000,
      days_61_90: 0,
      over_90_days: 0,
    },
  },
  '2': {
    id: '2',
    company_name: 'مؤسسة جدة للإنشاءات',
    company_info: {
      tax_number: '987654321',
      email: 'contact@jeddah-construction.com',
      phone: '+966-12-987-6543',
      address: 'شارع التحلية، جدة',
    },
    financial_summary: {
      total_invoices: 8,
      total_amount: 150000,
      paid_amount: 100000,
      pending_amount: 25000,
      overdue_amount: 25000,
      credit_limit: 300000,
      available_credit: 150000,
      currency: 'SAR',
    },
    payment_history: [
      {
        id: 'payment_4',
        invoice_number: 'INV-015',
        amount: 35000,
        payment_date: '2023-12-20',
        payment_method: 'تحويل بنكي',
        status: 'completed',
      },
    ],
    outstanding_invoices: [
      {
        id: 'inv_pending_3',
        invoice_number: 'INV-020',
        amount: 25000,
        due_date: '2024-02-01',
        days_overdue: 0,
        status: 'pending',
      },
      {
        id: 'inv_pending_4',
        invoice_number: 'INV-018',
        amount: 25000,
        due_date: '2023-12-30',
        days_overdue: 35,
        status: 'overdue',
      },
    ],
    aging_analysis: {
      current: 25000,
      days_31_60: 25000,
      days_61_90: 0,
      over_90_days: 0,
    },
  },
};

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const companyId = params.id;
    
    const companyBalance = mockCompanyBalanceDetails[companyId as keyof typeof mockCompanyBalanceDetails];
    
    if (!companyBalance) {
      return NextResponse.json(
        { error: 'الشركة غير موجودة', success: false },
        { status: 404 }
      );
    }

    return NextResponse.json({
      company_balance: companyBalance,
      success: true,
    });
  } catch (error) {
    console.error('Company balance details fetch error:', error);
    return NextResponse.json(
      { error: 'خطأ في جلب تفاصيل رصيد الشركة', success: false },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const companyId = params.id;
    const body = await request.json();
    
    const existingBalance = mockCompanyBalanceDetails[companyId as keyof typeof mockCompanyBalanceDetails];
    
    if (!existingBalance) {
      return NextResponse.json(
        { error: 'الشركة غير موجودة', success: false },
        { status: 404 }
      );
    }

    // In a real app, update the database
    const updatedBalance = {
      ...existingBalance,
      ...body,
    };

    return NextResponse.json({
      company_balance: updatedBalance,
      message: 'تم تحديث رصيد الشركة بنجاح',
      success: true,
    });
  } catch (error) {
    console.error('Company balance update error:', error);
    return NextResponse.json(
      { error: 'خطأ في تحديث رصيد الشركة', success: false },
      { status: 500 }
    );
  }
}