import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-middleware';

interface ReportFilters {
  reportType: 'summary' | 'intermediary' | 'client' | 'timeline';
  entityId?: string;
  startDate: string;
  endDate: string;
  invoiceType: 'all' | 'real' | 'digital';
}

// بيانات وهمية للاختبار - في التطبيق الحقيقي ستأتي من قاعدة البيانات
const mockInvoicesData = {
  real: [
    {
      id: 'r1',
      invoiceNumber: 'INV-2024-001',
      clientName: 'شركة النجاح',
      companyName: 'شركة الاستثمار الأولى',
      totalAmount: 15000,
      paidAmount: 15000,
      paymentStatus: 'paid',
      createdAt: '2024-01-15',
      intermediaryName: 'وسيط التجارة',
      intermediaryId: 'int1',
    },
    {
      id: 'r2',
      invoiceNumber: 'INV-2024-002',
      clientName: 'مؤسسة التقدم',
      companyName: 'شركة التطوير المحدودة',
      totalAmount: 22000,
      paidAmount: 0,
      paymentStatus: 'unpaid',
      createdAt: '2024-02-20',
      intermediaryName: 'وسيط المالية',
      intermediaryId: 'int2',
    },
  ],
  digital: [
    {
      id: 'd1',
      invoiceAmount: '12000',
      totalAmount: '13800',
      amountWithoutVat: '12000',
      isPaid: true,
      createdAt: '2024-01-20',
      distributionData: {
        mainIntermediary: {
          id: 'int1',
          name: 'وسيط التجارة',
          percentage: 15,
          amount: 1800,
        },
        ourShare: {
          percentage: 70,
          amount: 8400,
        },
        additionalIntermediaries: [
          {
            id: 'int3',
            name: 'وسيط إضافي',
            percentage: 15,
            amount: 1800,
          },
        ],
      },
    },
    {
      id: 'd2',
      invoiceAmount: '8000',
      totalAmount: '9200',
      amountWithoutVat: '8000',
      isPaid: false,
      createdAt: '2024-02-10',
      distributionData: {
        mainIntermediary: {
          id: 'int2',
          name: 'وسيط المالية',
          percentage: 20,
          amount: 1600,
        },
        ourShare: {
          percentage: 80,
          amount: 6400,
        },
        additionalIntermediaries: [],
      },
    },
  ],
};

const mockIntermediaries = [
  { id: 'int1', name: 'وسيط التجارة' },
  { id: 'int2', name: 'وسيط المالية' },
  { id: 'int3', name: 'وسيط إضافي' },
];

const mockClients = [
  { id: 'c1', name: 'شركة النجاح' },
  { id: 'c2', name: 'مؤسسة التقدم' },
];

function filterInvoicesByDate(invoices: any[], startDate: string, endDate: string) {
  return invoices.filter(invoice => {
    const invoiceDate = new Date(invoice.createdAt);
    const start = new Date(startDate);
    const end = new Date(endDate);
    return invoiceDate >= start && invoiceDate <= end;
  });
}

function generateSummaryReport(filters: ReportFilters) {
  let realInvoices = mockInvoicesData.real;
  let digitalInvoices = mockInvoicesData.digital;

  // فلترة حسب التاريخ
  realInvoices = filterInvoicesByDate(realInvoices, filters.startDate, filters.endDate);
  digitalInvoices = filterInvoicesByDate(digitalInvoices, filters.startDate, filters.endDate);

  // فلترة حسب نوع الفاتورة
  const allInvoices = [];
  if (filters.invoiceType === 'all' || filters.invoiceType === 'real') {
    allInvoices.push(...realInvoices);
  }
  if (filters.invoiceType === 'all' || filters.invoiceType === 'digital') {
    allInvoices.push(...digitalInvoices);
  }

  const totalRealAmount = realInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const totalDigitalAmount = digitalInvoices.reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0);
  const totalAmount = totalRealAmount + totalDigitalAmount;

  const paidRealAmount = realInvoices
    .filter(inv => inv.paymentStatus === 'paid')
    .reduce((sum, inv) => sum + inv.totalAmount, 0);
  const paidDigitalAmount = digitalInvoices
    .filter(inv => inv.isPaid)
    .reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0);
  const paidAmount = paidRealAmount + paidDigitalAmount;

  const ourTotalShare = digitalInvoices.reduce((sum, inv) => sum + inv.distributionData.ourShare.amount, 0);
  
  const intermediariesShare = digitalInvoices.reduce((sum, inv) => {
    const mainShare = inv.distributionData.mainIntermediary?.amount || 0;
    const additionalShare = inv.distributionData.additionalIntermediaries.reduce((acc, item) => acc + item.amount, 0);
    return sum + mainShare + additionalShare;
  }, 0);

  return {
    totalInvoices: allInvoices.length,
    totalAmount,
    paidAmount,
    unpaidAmount: totalAmount - paidAmount,
    realInvoices: realInvoices.length,
    digitalInvoices: digitalInvoices.length,
    ourTotalShare,
    intermediariesShare,
  };
}

function generateIntermediaryReport(filters: ReportFilters) {
  let digitalInvoices = filterInvoicesByDate(mockInvoicesData.digital, filters.startDate, filters.endDate);
  let realInvoices = filterInvoicesByDate(mockInvoicesData.real, filters.startDate, filters.endDate);

  const intermediariesData = new Map();

  // معالجة الفواتير الرقمية
  digitalInvoices.forEach(invoice => {
    if (invoice.distributionData.mainIntermediary) {
      const int = invoice.distributionData.mainIntermediary;
      if (!intermediariesData.has(int.id)) {
        intermediariesData.set(int.id, {
          id: int.id,
          name: int.name,
          totalInvoices: 0,
          totalAmount: 0,
          totalShare: 0,
          percentages: [],
          invoices: [],
        });
      }
      const data = intermediariesData.get(int.id);
      data.totalInvoices++;
      data.totalAmount += parseFloat(invoice.totalAmount);
      data.totalShare += int.amount;
      data.percentages.push(int.percentage);
      data.invoices.push({
        id: invoice.id,
        invoiceNumber: `DIG-${invoice.id.slice(-8).toUpperCase()}`,
        amount: parseFloat(invoice.totalAmount),
        share: int.amount,
        percentage: int.percentage,
        date: invoice.createdAt,
        type: 'digital',
      });
    }

    invoice.distributionData.additionalIntermediaries.forEach(int => {
      if (!intermediariesData.has(int.id)) {
        intermediariesData.set(int.id, {
          id: int.id,
          name: int.name,
          totalInvoices: 0,
          totalAmount: 0,
          totalShare: 0,
          percentages: [],
          invoices: [],
        });
      }
      const data = intermediariesData.get(int.id);
      data.totalInvoices++;
      data.totalAmount += parseFloat(invoice.totalAmount);
      data.totalShare += int.amount;
      data.percentages.push(int.percentage);
      data.invoices.push({
        id: invoice.id,
        invoiceNumber: `DIG-${invoice.id.slice(-8).toUpperCase()}`,
        amount: parseFloat(invoice.totalAmount),
        share: int.amount,
        percentage: int.percentage,
        date: invoice.createdAt,
        type: 'digital',
      });
    });
  });

  // معالجة الفواتير الحقيقية
  realInvoices.forEach(invoice => {
    if (invoice.intermediaryId) {
      if (!intermediariesData.has(invoice.intermediaryId)) {
        intermediariesData.set(invoice.intermediaryId, {
          id: invoice.intermediaryId,
          name: invoice.intermediaryName,
          totalInvoices: 0,
          totalAmount: 0,
          totalShare: 0,
          percentages: [],
          invoices: [],
        });
      }
      const data = intermediariesData.get(invoice.intermediaryId);
      data.totalInvoices++;
      data.totalAmount += invoice.totalAmount;
      // افتراض نسبة 10% للوسطاء في الفواتير الحقيقية
      const share = invoice.totalAmount * 0.1;
      data.totalShare += share;
      data.percentages.push(10);
      data.invoices.push({
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        amount: invoice.totalAmount,
        share,
        percentage: 10,
        date: invoice.createdAt,
        type: 'real',
      });
    }
  });

  // تحويل إلى مصفوفة وحساب متوسط النسبة
  const result = Array.from(intermediariesData.values()).map(data => ({
    ...data,
    avgPercentage: data.percentages.length > 0 
      ? data.percentages.reduce((sum, p) => sum + p, 0) / data.percentages.length 
      : 0,
  }));

  // فلترة حسب الوسيط المحدد
  if (filters.entityId) {
    return result.filter(item => item.id === filters.entityId);
  }

  return result;
}

export const GET = requireAuth(async (request, user) => {
  const { searchParams } = new URL(request.url);
  const filters: ReportFilters = {
    reportType: (searchParams.get('reportType') as ReportFilters['reportType']) || 'summary',
    entityId: searchParams.get('entityId') || undefined,
    startDate: searchParams.get('startDate') || '',
    endDate: searchParams.get('endDate') || '',
    invoiceType: (searchParams.get('invoiceType') as ReportFilters['invoiceType']) || 'all',
  };

  let data;
  switch (filters.reportType) {
    case 'summary':
    case 'timeline':
      data = generateSummaryReport(filters);
      break;
    case 'intermediary':
      data = generateIntermediaryReport(filters);
      break;
    case 'client':
      // في التطبيق الحقيقي، ستكون هناك دالة منفصلة لتقارير العملاء
      data = generateIntermediaryReport(filters);
      break;
    default:
      data = generateSummaryReport(filters);
  }

  return NextResponse.json({
    success: true,
    data,
    message: 'تم جلب بيانات التقرير بنجاح',
  });
});