import { NextRequest, NextResponse } from 'next/server';

interface ExportRequest {
  format: 'excel' | 'pdf';
  filters: {
    start_date?: string;
    end_date?: string;
    client_filter?: string;
    status_filter?: string;
  };
  data: any[];
}

export async function POST(req: NextRequest) {
  try {
    const body: ExportRequest = await req.json();
    const { format, filters, data } = body;

    if (!data || data.length === 0) {
      return NextResponse.json(
        { error: 'لا توجد بيانات للتصدير' },
        { status: 400 }
      );
    }

    // في التطبيق الحقيقي، هنا سيتم إنشاء الملف الفعلي
    // باستخدام مكتبات مثل exceljs للـ Excel أو puppeteer للـ PDF

    if (format === 'excel') {
      // محاكاة إنشاء ملف Excel
      const excelData = generateExcelReport(data, filters);
      
      return new NextResponse(excelData, {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="Unpaid_Invoices_Report_${new Date().toISOString().split('T')[0]}.xlsx"`,
        },
      });
    } else if (format === 'pdf') {
      // محاكاة إنشاء ملف PDF
      const pdfData = generatePDFReport(data, filters);
      
      return new NextResponse(pdfData, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="Unpaid_Invoices_Report_${new Date().toISOString().split('T')[0]}.pdf"`,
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

function generateExcelReport(data: any[], filters: any): Buffer {
  // هنا سيتم استخدام مكتبة مثل exceljs لإنشاء ملف Excel حقيقي
  // هذا مجرد محاكاة
  
  const excelContent = `
    تقرير الفواتير غير المدفوعة
    
    الفترة: ${filters.start_date || 'غير محدد'} إلى ${filters.end_date || 'غير محدد'}
    عدد الفواتير: ${data.length}
    
    ${data.map(invoice => `
      رقم الفاتورة: ${invoice.invoice_number}
      العميل: ${invoice.client_name}
      الشركة: ${invoice.client_company}
      المبلغ: ${invoice.amount}
      الحالة: ${invoice.status}
    `).join('\n')}
  `;

  return Buffer.from(excelContent, 'utf-8');
}

function generatePDFReport(data: any[], filters: any): Buffer {
  // هنا سيتم استخدام مكتبة مثل puppeteer أو pdf-lib لإنشاء ملف PDF حقيقي
  // هذا مجرد محاكاة
  
  const pdfContent = `
    PDF تقرير الفواتير غير المدفوعة
    
    الفترة: ${filters.start_date || 'غير محدد'} إلى ${filters.end_date || 'غير محدد'}
    عدد الفواتير: ${data.length}
    
    ${data.map(invoice => `
      رقم الفاتورة: ${invoice.invoice_number}
      العميل: ${invoice.client_name}
      الشركة: ${invoice.client_company}
      المبلغ: ${invoice.amount}
      الحالة: ${invoice.status}
    `).join('\n')}
  `;

  return Buffer.from(pdfContent, 'utf-8');
}