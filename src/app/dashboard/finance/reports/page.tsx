'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCurrency, formatDate } from '@/lib/utils';
import { 
  BarChart3,
  FileText,
  Download,
  Calendar,
  Users,
  TrendingUp,
  PieChart,
  FileSpreadsheet,
  FileDown,
  RefreshCw,
  Filter,
  DollarSign,
  Calculator
} from 'lucide-react';

interface ReportFilters {
  reportType: 'summary' | 'intermediary' | 'client' | 'timeline';
  entityId?: string;
  startDate: string;
  endDate: string;
  invoiceType: 'all' | 'real' | 'digital';
}

interface SummaryData {
  totalInvoices: number;
  totalAmount: number;
  paidAmount: number;
  unpaidAmount: number;
  realInvoices: number;
  digitalInvoices: number;
  ourTotalShare: number;
  intermediariesShare: number;
}

interface IntermediaryReport {
  id: string;
  name: string;
  totalInvoices: number;
  totalAmount: number;
  totalShare: number;
  avgPercentage: number;
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    amount: number;
    share: number;
    percentage: number;
    date: string;
    type: 'real' | 'digital';
  }>;
}

export default function ReportsPage() {
  const [filters, setFilters] = useState<ReportFilters>({
    reportType: 'summary',
    startDate: '',
    endDate: '',
    invoiceType: 'all',
  });
  const [isGenerating, setIsGenerating] = useState(false);

  const { hasPermission } = useAuth();

  // جلب البيانات للتقارير
  const { data: reportData, isLoading, refetch } = useQuery({
    queryKey: ['reports', filters],
    queryFn: async () => {
      const params = new URLSearchParams({
        reportType: filters.reportType,
        invoiceType: filters.invoiceType,
        ...(filters.startDate && { startDate: filters.startDate }),
        ...(filters.endDate && { endDate: filters.endDate }),
        ...(filters.entityId && { entityId: filters.entityId }),
      });

      const response = await fetch(`/api/reports?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      const result = await response.json();
      return result.data;
    },
    enabled: !!filters.startDate && !!filters.endDate,
  });

  // جلب قائمة الوسطاء والعملاء
  const { data: entities } = useQuery({
    queryKey: ['entities-for-reports'],
    queryFn: async () => {
      const [intermediariesRes, clientsRes] = await Promise.all([
        fetch('/api/intermediaries', {
          headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
        }),
        fetch('/api/clients', {
          headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
        }),
      ]);
      
      const [intermediaries, clients] = await Promise.all([
        intermediariesRes.json(),
        clientsRes.json(),
      ]);
      
      return {
        intermediaries: intermediaries.data || [],
        clients: clients.data || [],
      };
    },
  });

  const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
    setIsGenerating(true);
    try {
      const params = new URLSearchParams({
        reportType: filters.reportType,
        invoiceType: filters.invoiceType,
        format,
        ...(filters.startDate && { startDate: filters.startDate }),
        ...(filters.endDate && { endDate: filters.endDate }),
        ...(filters.entityId && { entityId: filters.entityId }),
      });

      const response = await fetch(`/api/reports/export?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `report-${filters.reportType}-${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Export error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const updateFilters = (key: keyof ReportFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const renderSummaryReport = (data: SummaryData) => (
    <div className="space-y-6">
      {/* إحصائيات عامة */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الفواتير</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalInvoices}</div>
            <p className="text-xs text-muted-foreground">
              حقيقية: {data.realInvoices} | رقمية: {data.digitalInvoices}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المبالغ</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(data.totalAmount)}</div>
            <p className="text-xs text-muted-foreground">
              جميع الفواتير
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">نصيبنا الإجمالي</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(data.ourTotalShare)}</div>
            <p className="text-xs text-muted-foreground">
              {data.totalAmount > 0 ? ((data.ourTotalShare / data.totalAmount) * 100).toFixed(1) : 0}% من الإجمالي
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">نصيب الوسطاء</CardTitle>
            <Users className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{formatCurrency(data.intermediariesShare)}</div>
            <p className="text-xs text-muted-foreground">
              {data.totalAmount > 0 ? ((data.intermediariesShare / data.totalAmount) * 100).toFixed(1) : 0}% من الإجمالي
            </p>
          </CardContent>
        </Card>
      </div>

      {/* مقارنة الدفع */}
      <Card>
        <CardHeader>
          <CardTitle>حالة المدفوعات</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-2">المبالغ المدفوعة</h4>
              <div className="text-2xl font-bold text-green-600">{formatCurrency(data.paidAmount)}</div>
              <div className="text-sm text-gray-500">
                {data.totalAmount > 0 ? ((data.paidAmount / data.totalAmount) * 100).toFixed(1) : 0}% من الإجمالي
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">المبالغ غير المدفوعة</h4>
              <div className="text-2xl font-bold text-red-600">{formatCurrency(data.unpaidAmount)}</div>
              <div className="text-sm text-gray-500">
                {data.totalAmount > 0 ? ((data.unpaidAmount / data.totalAmount) * 100).toFixed(1) : 0}% من الإجمالي
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderIntermediaryReport = (data: IntermediaryReport[]) => (
    <div className="space-y-6">
      {data.map((intermediary) => (
        <Card key={intermediary.id}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              {intermediary.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div>
                <label className="text-sm font-medium text-gray-600">عدد الفواتير</label>
                <p className="text-xl font-bold">{intermediary.totalInvoices}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">إجمالي المبالغ</label>
                <p className="text-xl font-bold">{formatCurrency(intermediary.totalAmount)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">إجمالي النصيب</label>
                <p className="text-xl font-bold text-blue-600">{formatCurrency(intermediary.totalShare)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">متوسط النسبة</label>
                <p className="text-xl font-bold">{intermediary.avgPercentage.toFixed(1)}%</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم الفاتورة</TableHead>
                    <TableHead>النوع</TableHead>
                    <TableHead>المبلغ</TableHead>
                    <TableHead>النصيب</TableHead>
                    <TableHead>النسبة</TableHead>
                    <TableHead>التاريخ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {intermediary.invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded text-xs ${
                          invoice.type === 'real' 
                            ? 'bg-blue-100 text-blue-800' 
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {invoice.type === 'real' ? 'حقيقية' : 'رقمية'}
                        </span>
                      </TableCell>
                      <TableCell>{formatCurrency(invoice.amount)}</TableCell>
                      <TableCell className="font-bold text-blue-600">{formatCurrency(invoice.share)}</TableCell>
                      <TableCell>{invoice.percentage.toFixed(1)}%</TableCell>
                      <TableCell>{formatDate(invoice.date)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  if (!hasPermission('view_reports')) {
    return (
      <div className="text-center py-8 text-gray-500">
        <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p>ليس لديك صلاحية لعرض التقارير</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* العنوان الرئيسي */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">التقارير المالية</h1>
          <p className="text-gray-600 mt-2">تقارير مفصلة وتحليلات شاملة للفواتير والمعاملات</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => refetch()}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            تحديث البيانات
          </Button>
        </div>
      </div>

      {/* فلاتر التقرير */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            فلاتر التقرير
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">نوع التقرير</label>
              <Select value={filters.reportType} onValueChange={(value) => updateFilters('reportType', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="summary">ملخص عام</SelectItem>
                  <SelectItem value="intermediary">تقرير الوسطاء</SelectItem>
                  <SelectItem value="client">تقرير العملاء</SelectItem>
                  <SelectItem value="timeline">تقرير زمني</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">نوع الفواتير</label>
              <Select value={filters.invoiceType} onValueChange={(value) => updateFilters('invoiceType', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الأنواع</SelectItem>
                  <SelectItem value="real">الفواتير الحقيقية</SelectItem>
                  <SelectItem value="digital">الفواتير الرقمية</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(filters.reportType === 'intermediary' || filters.reportType === 'client') && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  {filters.reportType === 'intermediary' ? 'اختر الوسيط' : 'اختر العميل'}
                </label>
                <Select value={filters.entityId || ''} onValueChange={(value) => updateFilters('entityId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder={filters.reportType === 'intermediary' ? 'جميع الوسطاء' : 'جميع العملاء'} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">الجميع</SelectItem>
                    {(filters.reportType === 'intermediary' ? entities?.intermediaries : entities?.clients)?.map((entity: any) => (
                      <SelectItem key={entity.id} value={entity.id}>
                        {entity.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">من تاريخ</label>
              <Input
                type="date"
                value={filters.startDate}
                onChange={(e) => updateFilters('startDate', e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">إلى تاريخ</label>
              <Input
                type="date"
                value={filters.endDate}
                onChange={(e) => updateFilters('endDate', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* أزرار التصدير */}
      {reportData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              تصدير التقرير
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => handleExport('pdf')}
                disabled={isGenerating}
                className="flex items-center gap-2"
              >
                <FileDown className="h-4 w-4" />
                تصدير PDF
              </Button>
              <Button
                onClick={() => handleExport('excel')}
                disabled={isGenerating}
                variant="outline"
                className="flex items-center gap-2"
              >
                <FileSpreadsheet className="h-4 w-4" />
                تصدير Excel
              </Button>
              <Button
                onClick={() => handleExport('csv')}
                disabled={isGenerating}
                variant="outline"
                className="flex items-center gap-2"
              >
                <FileText className="h-4 w-4" />
                تصدير CSV
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* عرض التقرير */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : !filters.startDate || !filters.endDate ? (
        <Card>
          <CardContent className="text-center py-12">
            <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">يرجى تحديد الفترة الزمنية لعرض التقرير</p>
          </CardContent>
        </Card>
      ) : !reportData ? (
        <Card>
          <CardContent className="text-center py-12">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">لا توجد بيانات للفترة المحددة</p>
          </CardContent>
        </Card>
      ) : (
        <div>
          {filters.reportType === 'summary' && renderSummaryReport(reportData)}
          {filters.reportType === 'intermediary' && renderIntermediaryReport(reportData)}
          {filters.reportType === 'client' && renderIntermediaryReport(reportData)}
          {filters.reportType === 'timeline' && renderSummaryReport(reportData)}
        </div>
      )}
    </div>
  );
}