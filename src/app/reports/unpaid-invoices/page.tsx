'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Calendar,
  Download,
  FileText,
  Filter,
  Search,
  RefreshCw,
  AlertTriangle,
  Clock,
  Euro,
  Building2,
  User
} from 'lucide-react';

interface UnpaidInvoice {
  id: string;
  invoice_number: string;
  client_name: string;
  client_company: string;
  invoice_date: string;
  due_date: string;
  amount: number;
  currency: string;
  status: 'overdue' | 'due_soon' | 'critical';
  days_overdue: number;
}

export default function UnpaidInvoicesPage() {
  const [invoices, setInvoices] = useState<UnpaidInvoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    start_date: '',
    end_date: '',
    client_filter: '',
    status_filter: ''
  });

  const mockUnpaidInvoices: UnpaidInvoice[] = [
    {
      id: '1',
      invoice_number: 'INV-2024-001',
      client_name: 'أحمد محمد',
      client_company: 'شركة التطوير المتقدم',
      invoice_date: '2024-01-15',
      due_date: '2024-02-15',
      amount: 15000,
      currency: 'EUR',
      status: 'critical',
      days_overdue: 30
    },
    {
      id: '2',
      invoice_number: 'INV-2024-002',
      client_name: 'فاطمة العلي',
      client_company: 'مؤسسة النور للتجارة',
      invoice_date: '2024-01-20',
      due_date: '2024-02-20',
      amount: 8500,
      currency: 'EUR',
      status: 'overdue',
      days_overdue: 15
    },
    {
      id: '3',
      invoice_number: 'INV-2024-003',
      client_name: 'محمد الخالدي',
      client_company: 'شركة البناء الحديث',
      invoice_date: '2024-02-01',
      due_date: '2024-03-03',
      amount: 22000,
      currency: 'EUR',
      status: 'due_soon',
      days_overdue: 5
    },
    {
      id: '4',
      invoice_number: 'INV-2024-004',
      client_name: 'سارة المنصوري',
      client_company: 'مكتب الاستشارات القانونية',
      invoice_date: '2024-02-10',
      due_date: '2024-03-12',
      amount: 5200,
      currency: 'EUR',
      status: 'overdue',
      days_overdue: 8
    }
  ];

  useEffect(() => {
    loadUnpaidInvoices();
  }, [filters]);

  const loadUnpaidInvoices = async () => {
    setLoading(true);
    try {
      // محاكاة استدعاء API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      let filteredInvoices = mockUnpaidInvoices;
      
      // تطبيق الفلاتر
      if (filters.client_filter) {
        filteredInvoices = filteredInvoices.filter(invoice => 
          invoice.client_name.includes(filters.client_filter) ||
          invoice.client_company.includes(filters.client_filter)
        );
      }
      
      if (filters.status_filter) {
        filteredInvoices = filteredInvoices.filter(invoice => 
          invoice.status === filters.status_filter
        );
      }
      
      setInvoices(filteredInvoices);
      setError('');
    } catch (err) {
      setError('خطأ في تحميل الفواتير غير المدفوعة');
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = async () => {
    try {
      const response = await fetch('/api/reports/unpaid-invoices/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          format: 'excel',
          filters,
          data: invoices
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Unpaid_Invoices_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      setError('خطأ في تصدير التقرير إلى Excel');
    }
  };

  const exportToPDF = async () => {
    try {
      const response = await fetch('/api/reports/unpaid-invoices/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          format: 'pdf',
          filters,
          data: invoices
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Unpaid_Invoices_Report_${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      setError('خطأ في تصدير التقرير إلى PDF');
    }
  };

  const getStatusBadge = (status: string, daysOverdue: number) => {
    const statusConfig = {
      critical: { 
        class: 'bg-red-500 text-white', 
        text: `متأخر ${daysOverdue} يوم`, 
        icon: AlertTriangle 
      },
      overdue: { 
        class: 'bg-orange-500 text-white', 
        text: `متأخر ${daysOverdue} يوم`, 
        icon: Clock 
      },
      due_soon: { 
        class: 'bg-yellow-500 text-white', 
        text: `مستحق خلال ${daysOverdue} أيام`, 
        icon: Clock 
      },
    };

    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;

    return (
      <Badge className={`${config.class} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {config.text}
      </Badge>
    );
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const totalUnpaidAmount = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">كشف الفواتير غير المدفوعة</h1>
          <p className="text-muted-foreground">
            عرض وإدارة جميع الفواتير المستحقة وغير المدفوعة
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={exportToExcel}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            تصدير إلى Excel
          </Button>
          <Button 
            onClick={exportToPDF}
            className="flex items-center gap-2"
          >
            <FileText className="h-4 w-4" />
            تصدير إلى PDF
          </Button>
        </div>
      </div>

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">{error}</AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            فلترة النتائج
          </CardTitle>
          <CardDescription>حدد المعايير لتصفية الفواتير غير المدفوعة</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start-date">تاريخ البداية</Label>
              <Input
                id="start-date"
                type="date"
                value={filters.start_date}
                onChange={(e) => setFilters(prev => ({ ...prev, start_date: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end-date">تاريخ النهاية</Label>
              <Input
                id="end-date"
                type="date"
                value={filters.end_date}
                onChange={(e) => setFilters(prev => ({ ...prev, end_date: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="client-filter">العميل أو الشركة</Label>
              <Input
                id="client-filter"
                placeholder="ابحث عن عميل أو شركة..."
                value={filters.client_filter}
                onChange={(e) => setFilters(prev => ({ ...prev, client_filter: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status-filter">حالة الاستحقاق</Label>
              <Select 
                value={filters.status_filter} 
                onValueChange={(value) => setFilters(prev => ({ ...prev, status_filter: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="جميع الحالات" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">جميع الحالات</SelectItem>
                  <SelectItem value="critical">حرج (أكثر من 30 يوم)</SelectItem>
                  <SelectItem value="overdue">متأخر</SelectItem>
                  <SelectItem value="due_soon">مستحق قريباً</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <Button onClick={loadUnpaidInvoices} variant="outline">
              <Search className="h-4 w-4 mr-2" />
              عرض التقرير
            </Button>
            <Button 
              onClick={() => setFilters({ start_date: '', end_date: '', client_filter: '', status_filter: '' })}
              variant="ghost"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              إعادة تعيين
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الفواتير غير المدفوعة</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{invoices.length}</div>
            <p className="text-xs text-muted-foreground">فاتورة مستحقة</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المبلغ المستحق</CardTitle>
            <Euro className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalUnpaidAmount, 'EUR')}</div>
            <p className="text-xs text-muted-foreground">إجمالي المبالغ غير المحصلة</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الفواتير الحرجة</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {invoices.filter(inv => inv.status === 'critical').length}
            </div>
            <p className="text-xs text-muted-foreground">فاتورة متأخرة أكثر من 30 يوم</p>
          </CardContent>
        </Card>
      </div>

      {/* Invoices Table */}
      <Card>
        <CardHeader>
          <CardTitle>الفواتير غير المدفوعة</CardTitle>
          <CardDescription>قائمة تفصيلية بجميع الفواتير المستحقة</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <RefreshCw className="h-6 w-6 animate-spin" />
              <span className="mr-2">جاري تحميل البيانات...</span>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم الفاتورة</TableHead>
                    <TableHead>اسم العميل</TableHead>
                    <TableHead>الشركة</TableHead>
                    <TableHead>تاريخ الفاتورة</TableHead>
                    <TableHead>تاريخ الاستحقاق</TableHead>
                    <TableHead>المبلغ</TableHead>
                    <TableHead>حالة الدفع</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-blue-600" />
                          {invoice.invoice_number}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-500" />
                          {invoice.client_name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-gray-500" />
                          {invoice.client_company}
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(invoice.invoice_date)}</TableCell>
                      <TableCell className={
                        invoice.status === 'critical' ? 'text-red-600 font-medium' : 
                        invoice.status === 'overdue' ? 'text-orange-600 font-medium' : ''
                      }>
                        {formatDate(invoice.due_date)}
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(invoice.amount, invoice.currency)}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(invoice.status, invoice.days_overdue)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}