import { NextRequest, NextResponse } from 'next/server';

// Mock finance analytics data
const mockFinanceAnalytics = {
  overview: {
    total_revenue: 1500000,
    total_outstanding: 250000,
    total_overdue: 75000,
    collection_efficiency: 92.5,
    average_collection_period: 28,
    total_companies: 45,
    active_companies: 42,
    period: 'يناير 2024',
  },
  monthly_trends: [
    { month: 'يوليو 2023', revenue: 120000, outstanding: 25000, collection_rate: 88 },
    { month: 'أغسطس 2023', revenue: 135000, outstanding: 30000, collection_rate: 90 },
    { month: 'سبتمبر 2023', revenue: 142000, outstanding: 28000, collection_rate: 91 },
    { month: 'أكتوبر 2023', revenue: 158000, outstanding: 32000, collection_rate: 89 },
    { month: 'نوفمبر 2023', revenue: 165000, outstanding: 35000, collection_rate: 87 },
    { month: 'ديسمبر 2023', revenue: 180000, outstanding: 40000, collection_rate: 85 },
    { month: 'يناير 2024', revenue: 195000, outstanding: 45000, collection_rate: 93 },
  ],
  aging_analysis: {
    current: 175000,      // 0-30 days
    days_31_60: 45000,    // 31-60 days
    days_61_90: 20000,    // 61-90 days
    over_90_days: 10000,  // Over 90 days
  },
  top_debtors: [
    {
      company_name: 'شركة الرياض للتجارة',
      outstanding_amount: 50000,
      overdue_amount: 20000,
      payment_status: 'current',
    },
    {
      company_name: 'مجموعة الخليج التجارية',
      outstanding_amount: 55000,
      overdue_amount: 40000,
      payment_status: 'critical',
    },
    {
      company_name: 'مؤسسة جدة للإنشاءات',
      outstanding_amount: 50000,
      overdue_amount: 25000,
      payment_status: 'overdue',
    },
  ],
  payment_methods: {
    bank_transfer: 65,
    cash: 20,
    check: 12,
    card: 3,
  },
  collection_forecast: [
    { week: 'الأسبوع 1', expected: 45000, probability: 'high' },
    { week: 'الأسبوع 2', expected: 30000, probability: 'medium' },
    { week: 'الأسبوع 3', expected: 25000, probability: 'medium' },
    { week: 'الأسبوع 4', expected: 15000, probability: 'low' },
  ],
  risk_analysis: {
    low_risk_companies: 28,
    medium_risk_companies: 12,
    high_risk_companies: 5,
    total_at_risk_amount: 125000,
  },
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'current_month';
    const include_trends = searchParams.get('include_trends') === 'true';
    const include_forecast = searchParams.get('include_forecast') === 'true';

    let response: any = {
      overview: mockFinanceAnalytics.overview,
      aging_analysis: mockFinanceAnalytics.aging_analysis,
      top_debtors: mockFinanceAnalytics.top_debtors,
      payment_methods: mockFinanceAnalytics.payment_methods,
      risk_analysis: mockFinanceAnalytics.risk_analysis,
      success: true,
    };

    // Add optional data based on query parameters
    if (include_trends) {
      response = {
        ...response,
        monthly_trends: mockFinanceAnalytics.monthly_trends,
      };
    }

    if (include_forecast) {
      response = {
        ...response,
        collection_forecast: mockFinanceAnalytics.collection_forecast,
      };
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error('Finance analytics fetch error:', error);
    return NextResponse.json(
      { error: 'خطأ في جلب التحليلات المالية', success: false },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { report_type, date_range, filters } = body;

    // Generate custom finance report based on parameters
    let customReport = {
      report_type,
      date_range,
      generated_at: new Date().toISOString(),
      data: {},
    };

    switch (report_type) {
      case 'aging_report':
        customReport.data = {
          aging_analysis: mockFinanceAnalytics.aging_analysis,
          detailed_breakdown: mockFinanceAnalytics.top_debtors,
        };
        break;
      case 'collection_report':
        customReport.data = {
          collection_trends: mockFinanceAnalytics.monthly_trends,
          forecast: mockFinanceAnalytics.collection_forecast,
        };
        break;
      case 'risk_assessment':
        customReport.data = {
          risk_analysis: mockFinanceAnalytics.risk_analysis,
          high_risk_companies: mockFinanceAnalytics.top_debtors.filter(
            company => company.payment_status === 'critical'
          ),
        };
        break;
      default:
        customReport.data = mockFinanceAnalytics;
    }

    return NextResponse.json({
      report: customReport,
      message: 'تم إنشاء التقرير المالي بنجاح',
      success: true,
    });
  } catch (error) {
    console.error('Custom finance report generation error:', error);
    return NextResponse.json(
      { error: 'خطأ في إنشاء التقرير المالي', success: false },
      { status: 500 }
    );
  }
}