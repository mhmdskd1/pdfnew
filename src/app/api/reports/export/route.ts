import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-middleware';

// محاكاة تصدير CSV
function generateCSV(data: any, reportType: string): string {
  let csv = '';
  
  if (reportType === 'summary') {
    csv = 'المؤشر,القيمة\n';
    csv += `إجمالي الفواتير,${data.totalInvoices}\n`;
    csv += `إجمالي المبالغ,${data.totalAmount}\n`;
    csv += `المبالغ المدفوعة,${data.paidAmount}\n`;
    csv += `المبالغ غير المدفوعة,${data.unpaidAmount}\n`;
    csv += `الفواتير الحقيقية,${data.realInvoices}\n`;
    csv += `الفواتير الرقمية,${data.digitalInvoices}\n`;
    csv += `نصيبنا الإجمالي,${data.ourTotalShare}\n`;
    csv += `نصيب الوسطاء,${data.intermediariesShare}\n`;
  } else if (reportType === 'intermediary') {
    csv = 'اسم الوسيط,عدد الفواتير,إجمالي المبالغ,إجمالي النصيب,متوسط النسبة\n';
    data.forEach((intermediary: any) => {
      csv += `${intermediary.name},${intermediary.totalInvoices},${intermediary.totalAmount},${intermediary.totalShare},${intermediary.avgPercentage.toFixed(1)}%\n`;
    });
  }
  
  return csv;
}

// محاكاة تصدير Excel (في التطبيق الحقيقي استخدم مكتبة مثل xlsx)
function generateExcel(data: any, reportType: string): Buffer {
  // هذا مثال مبسط - في التطبيق الحقيقي استخدم مكتبة xlsx
  const csv = generateCSV(data, reportType);
  return Buffer.from(csv, 'utf-8');
}

// محاكاة تصدير PDF (في التطبيق الحقيقي استخدم مكتبة مثل puppeteer أو jsPDF)
function generatePDF(data: any, reportType: string): Buffer {
  let html = `
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="UTF-8">
      <title>التقرير المالي</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 20px; direction: rtl; }
        .header { text-align: center; margin-bottom: 30px; }
        .stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 30px; }
        .stat-card { border: 1px solid #ddd; padding: 15px; border-radius: 8px; }
        .stat-title { font-weight: bold; color: #333; margin-bottom: 5px; }
        .stat-value { font-size: 1.5em; color: #0066cc; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 10px; text-align: right; }
        th { background-color: #f5f5f5; font-weight: bold; }
        .footer { margin-top: 30px; text-align: center; font-size: 0.9em; color: #666; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>التقرير المالي</h1>
        <p>تاريخ التقرير: ${new Date().toLocaleDateString('ar-SA')}</p>
      </div>
  `;

  if (reportType === 'summary') {
    html += `
      <div class="stats">
        <div class="stat-card">
          <div class="stat-title">إجمالي الفواتير</div>
          <div class="stat-value">${data.totalInvoices}</div>
        </div>
        <div class="stat-card">
          <div class="stat-title">إجمالي المبالغ</div>
          <div class="stat-value">${data.totalAmount.toLocaleString()} ريال</div>
        </div>
        <div class="stat-card">
          <div class="stat-title">المبالغ المدفوعة</div>
          <div class="stat-value">${data.paidAmount.toLocaleString()} ريال</div>
        </div>
        <div class="stat-card">
          <div class="stat-title">نصيبنا الإجمالي</div>
          <div class="stat-value">${data.ourTotalShare.toLocaleString()} ريال</div>
        </div>
      </div>
    `;
  } else if (reportType === 'intermediary') {
    html += `
      <table>
        <thead>
          <tr>
            <th>اسم الوسيط</th>
            <th>عدد الفواتير</th>
            <th>إجمالي المبالغ</th>
            <th>إجمالي النصيب</th>
            <th>متوسط النسبة</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    data.forEach((intermediary: any) => {
      html += `
        <tr>
          <td>${intermediary.name}</td>
          <td>${intermediary.totalInvoices}</td>
          <td>${intermediary.totalAmount.toLocaleString()} ريال</td>
          <td>${intermediary.totalShare.toLocaleString()} ريال</td>
          <td>${intermediary.avgPercentage.toFixed(1)}%</td>
        </tr>
      `;
    });
    
    html += `
        </tbody>
      </table>
    `;
  }

  html += `
      <div class="footer">
        <p>تم إنشاء التقرير تلقائياً من نظام إدارة الفواتير</p>
      </div>
    </body>
    </html>
  `;

  // في التطبيق الحقيقي، استخدم مكتبة لتحويل HTML إلى PDF
  return Buffer.from(html, 'utf-8');
}

export const GET = requireAuth(async (request, user) => {
  const { searchParams } = new URL(request.url);
  const reportType = searchParams.get('reportType') || 'summary';
  const format = searchParams.get('format') || 'pdf';
  const entityId = searchParams.get('entityId');
  const startDate = searchParams.get('startDate') || '';
  const endDate = searchParams.get('endDate') || '';
  const invoiceType = searchParams.get('invoiceType') || 'all';

  // جلب البيانات (استخدم نفس منطق API التقارير)
  const reportResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/reports?${searchParams.toString()}`, {
    headers: {
      Authorization: request.headers.get('Authorization') || '',
    },
  });
  
  if (!reportResponse.ok) {
    return NextResponse.json(
      { success: false, message: 'خطأ في جلب بيانات التقرير' },
      { status: 500 }
    );
  }

  const reportData = await reportResponse.json();
  const data = reportData.data;

  let fileBuffer: Buffer;
  let contentType: string;
  let fileExtension: string;

  switch (format) {
    case 'csv':
      fileBuffer = Buffer.from(generateCSV(data, reportType), 'utf-8');
      contentType = 'text/csv; charset=utf-8';
      fileExtension = 'csv';
      break;
    case 'excel':
      fileBuffer = generateExcel(data, reportType);
      contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      fileExtension = 'xlsx';
      break;
    case 'pdf':
    default:
      fileBuffer = generatePDF(data, reportType);
      contentType = 'application/pdf';
      fileExtension = 'pdf';
      break;
  }

  const fileName = `report-${reportType}-${new Date().toISOString().split('T')[0]}.${fileExtension}`;

  return new NextResponse(fileBuffer, {
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="${fileName}"`,
      'Content-Length': fileBuffer.length.toString(),
    },
  });
});