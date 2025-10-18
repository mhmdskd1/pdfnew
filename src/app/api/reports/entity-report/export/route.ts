import { NextRequest, NextResponse } from 'next/server';

interface ExportRequest {
  format: 'excel' | 'pdf';
  entity: {
    id: string;
    name: string;
    type: string;
  };
  transactions: any[];
  filters: {
    start_date?: string;
    end_date?: string;
    transaction_type?: string;
    status_filter?: string;
  };
}

export async function POST(req: NextRequest) {
  try {
    const body: ExportRequest = await req.json();
    const { format, entity, transactions, filters } = body;

    if (!entity || !transactions) {
      return NextResponse.json(
        { error: 'بيانات الجهة أو المعاملات مفقودة' },
        { status: 400 }
      );
    }

    if (format === 'excel') {
      const excelData = generateExcelReport(entity, transactions, filters);
      
      return new NextResponse(excelData, {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="Entity_Report_${entity.name}_${new Date().toISOString().split('T')[0]}.xlsx"`,
        },
      });
    } else if (format === 'pdf') {
      const pdfData = generatePDFReport(entity, transactions, filters);
      
      return new NextResponse(pdfData, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="Entity_Report_${entity.name}_${new Date().toISOString().split('T')[0]}.pdf"`,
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

function generateExcelReport(entity: any, transactions: any[], filters: any): Buffer {
  const excelContent = `
    تقرير ${entity.name} - ${getEntityTypeArabic(entity.type)}
    
    الفترة: ${filters.start_date || 'غير محدد'} إلى ${filters.end_date || 'غير محدد'}
    عدد المعاملات: ${transactions.length}
    
    بيانات الجهة:
    الاسم: ${entity.name}
    النوع: ${getEntityTypeArabic(entity.type)}
    البريد الإلكتروني: ${entity.email || 'غير محدد'}
    الهاتف: ${entity.phone || 'غير محدد'}
    
    تفاصيل المعاملات:
    ${transactions.map(txn => `
      رقم العملية: ${txn.transaction_number}
      النوع: ${getTransactionTypeArabic(txn.type)}
      المبلغ: ${txn.amount}
      الحالة: ${getStatusArabic(txn.status)}
      التاريخ: ${txn.date}
      الوصف: ${txn.description}
    `).join('\n')}
  `;

  return Buffer.from(excelContent, 'utf-8');
}

function generatePDFReport(entity: any, transactions: any[], filters: any): Buffer {
  const pdfContent = `
    PDF تقرير ${entity.name} - ${getEntityTypeArabic(entity.type)}
    
    الفترة: ${filters.start_date || 'غير محدد'} إلى ${filters.end_date || 'غير محدد'}
    عدد المعاملات: ${transactions.length}
    
    بيانات الجهة:
    الاسم: ${entity.name}
    النوع: ${getEntityTypeArabic(entity.type)}
    
    تفاصيل المعاملات:
    ${transactions.map(txn => `
      رقم العملية: ${txn.transaction_number}
      النوع: ${getTransactionTypeArabic(txn.type)}
      المبلغ: ${txn.amount}
      الحالة: ${getStatusArabic(txn.status)}
      التاريخ: ${txn.date}
      الوصف: ${txn.description}
    `).join('\n')}
  `;

  return Buffer.from(pdfContent, 'utf-8');
}

function getEntityTypeArabic(type: string): string {
  const types = {
    intermediary: 'وسيط',
    financier: 'ممول',
    company: 'شركة'
  };
  return types[type as keyof typeof types] || type;
}

function getTransactionTypeArabic(type: string): string {
  const types = {
    invoice: 'فاتورة',
    payment: 'دفعة',
    commission: 'عمولة',
    profit_share: 'حصة أرباح'
  };
  return types[type as keyof typeof types] || type;
}

function getStatusArabic(status: string): string {
  const statuses = {
    completed: 'مكتمل',
    pending: 'معلق',
    cancelled: 'ملغي'
  };
  return statuses[status as keyof typeof statuses] || status;
}