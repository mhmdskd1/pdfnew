import { NextRequest, NextResponse } from 'next/server';

interface ExportRequest {
  format: 'excel' | 'pdf';
  company_id: string;
  profit_data: {
    company_name: string;
    period_start: string;
    period_end: string;
    total_revenue: number;
    total_expenses: number;
    net_profit: number;
    profit_margin: number;
    currency: string;
    vat_collected: number;
    commissions_paid: number;
    profit_shares_distributed: number;
  };
  profit_details: any[];
  filters: {
    start_date?: string;
    end_date?: string;
    category_filter?: string;
    type_filter?: string;
  };
}

export async function POST(req: NextRequest) {
  try {
    const body: ExportRequest = await req.json();
    const { format, profit_data, profit_details, filters } = body;

    if (!profit_data) {
      return NextResponse.json(
        { error: 'بيانات الأرباح مفقودة' },
        { status: 400 }
      );
    }

    if (format === 'excel') {
      const excelData = generateExcelReport(profit_data, profit_details, filters);
      
      return new NextResponse(excelData, {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="Company_Profits_${profit_data.company_name}_${new Date().toISOString().split('T')[0]}.xlsx"`,
        },
      });
    } else if (format === 'pdf') {
      const pdfData = generatePDFReport(profit_data, profit_details, filters);
      
      return new NextResponse(pdfData, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="Company_Profits_${profit_data.company_name}_${new Date().toISOString().split('T')[0]}.pdf"`,
        },
      });
    }

    return NextResponse.json(
      { error: 'صيغة التصدير غير مدعومة' },
      { status: 400 }
    );

  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json(
      { error: 'خطأ في تصدير التقرير' },
      { status: 500 }
    );
  }
}

function generateExcelReport(profitData: any, profitDetails: any[], filters: any): Buffer {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: profitData.currency,
    }).format(amount);
  };

  const excelContent = `
    تقرير أرباح شركة: ${profitData.company_name}
    
    فترة التقرير: ${profitData.period_start} إلى ${profitData.period_end}
    
    ═══════════════════════════════════════════
    ملخص الأرباح:
    ═══════════════════════════════════════════
    إجمالي الإيرادات: ${formatCurrency(profitData.total_revenue)}
    إجمالي المصروفات: ${formatCurrency(profitData.total_expenses)}
    صافي الربح: ${formatCurrency(profitData.net_profit)}
    هامش الربح: ${profitData.profit_margin.toFixed(1)}%
    
    ═══════════════════════════════════════════
    تفاصيل إضافية:
    ═══════════════════════════════════════════
    ضرائب القيمة المضافة المحصلة: ${formatCurrency(profitData.vat_collected)}
    العمولات المدفوعة: ${formatCurrency(profitData.commissions_paid)}
    حصص الأرباح الموزعة: ${formatCurrency(profitData.profit_shares_distributed)}
    
    ═══════════════════════════════════════════
    تفاصيل المعاملات (${profitDetails.length} معاملة):
    ═══════════════════════════════════════════
    ${profitDetails.map(detail => `
    التاريخ: ${detail.date}
    النوع: ${getTransactionTypeArabic(detail.type)}
    المبلغ: ${formatCurrency(Math.abs(detail.amount))} ${detail.amount < 0 ? '(صادر)' : '(وارد)'}
    الوصف: ${detail.description}
    الفئة: ${detail.category}
    ${detail.invoice_number ? `رقم الفاتورة: ${detail.invoice_number}` : ''}
    ${detail.vat_rate ? `معدل الضريبة: ${detail.vat_rate}%` : ''}
    ────────────────────────────────────────────
    `).join('')}
    
    ═══════════════════════════════════════════
    تم إنشاء التقرير في: ${new Date().toLocaleString('ar-SA')}
    ═══════════════════════════════════════════
  `;

  return Buffer.from(excelContent, 'utf-8');
}

function generatePDFReport(profitData: any, profitDetails: any[], filters: any): Buffer {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: profitData.currency,
    }).format(amount);
  };

  const pdfContent = `
    PDF تقرير أرباح شركة: ${profitData.company_name}
    
    فترة التقرير: ${profitData.period_start} إلى ${profitData.period_end}
    
    ملخص الأرباح:
    إجمالي الإيرادات: ${formatCurrency(profitData.total_revenue)}
    إجمالي المصروفات: ${formatCurrency(profitData.total_expenses)}
    صافي الربح: ${formatCurrency(profitData.net_profit)}
    هامش الربح: ${profitData.profit_margin.toFixed(1)}%
    
    تفاصيل المعاملات:
    ${profitDetails.map(detail => `
    ${detail.date} - ${getTransactionTypeArabic(detail.type)}
    المبلغ: ${formatCurrency(Math.abs(detail.amount))} ${detail.amount < 0 ? '(صادر)' : '(وارد)'}
    ${detail.description}
    `).join('\n')}
    
    تم إنشاء التقرير في: ${new Date().toLocaleString('ar-SA')}
  `;

  return Buffer.from(pdfContent, 'utf-8');
}

function getTransactionTypeArabic(type: string): string {
  const types = {
    revenue: 'إيراد',
    expense: 'مصروف',
    vat: 'ضريبة قيمة مضافة',
    commission: 'عمولة',
    profit_share: 'حصة أرباح'
  };
  return types[type as keyof typeof types] || type;
}