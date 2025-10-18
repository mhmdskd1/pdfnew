'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { formatCurrency, formatDate } from '@/lib/utils';
import { 
  Search, 
  Filter,
  Eye,
  MoreHorizontal,
  Calculator,
  DollarSign,
  TrendingUp,
  RefreshCw,
  Users,
  CheckCircle,
  XCircle,
  FileDown,
  FileSpreadsheet,
  FileText
} from 'lucide-react';

interface DigitalInvoice {
  id: string;
  invoiceAmount: string;
  vatRate: string;
  vatAmount: string;
  totalAmount: string;
  amountWithoutVat: string;
  distributionData: {
    mainIntermediary?: {
      id: string;
      name: string;
      percentage: number;
      amount: number;
    };
    ourShare: {
      percentage: number;
      amount: number;
    };
    additionalIntermediaries: Array<{
      id: string;
      name: string;
      percentage: number;
      amount: number;
    }>;
  };
  isPaid: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function DigitalInvoicesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedInvoice, setSelectedInvoice] = useState<DigitalInvoice | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const { hasPermission } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // جلب الفواتير الرقمية
  const { data: invoices, isLoading, refetch } = useQuery<DigitalInvoice[]>({
    queryKey: ['digital-invoices', statusFilter, dateRange],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('isPaid', statusFilter);
      if (dateRange.start) params.append('startDate', dateRange.start);
      if (dateRange.end) params.append('endDate', dateRange.end);

      const response = await fetch(`/api/invoices/digital?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      const result = await response.json();
      return result.data || [];
    },
  });

  // تحديث حالة الدفع
  const updatePaymentStatusMutation = useMutation({
    mutationFn: async ({ invoiceId, isPaid }: { invoiceId: string; isPaid: boolean }) => {
      const response = await fetch(`/api/invoices/digital/${invoiceId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({ isPaid }),
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: () => {
      toast({
        title: 'تم تحديث حالة الدفع',
        description: 'تم تحديث حالة الدفع بنجاح',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: ['digital-invoices'] });
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ في التحديث',
        description: error.message,
        variant: 'error',
      });
    },
  });

  // فلترة الفواتير حسب البحث
  const filteredInvoices = invoices?.filter(invoice => {
    const searchLower = searchTerm.toLowerCase();
    return (
      invoice.id.toLowerCase().includes(searchLower) ||
      invoice.distributionData.mainIntermediary?.name.toLowerCase().includes(searchLower) ||
      invoice.distributionData.additionalIntermediaries.some(item => 
        item.name.toLowerCase().includes(searchLower)
      )
    );
  }) || [];

  const getStatusBadge = (isPaid: boolean) => {
    return isPaid ? (
      <Badge className="bg-green-100 text-green-800 border-green-200">مدفوع</Badge>
    ) : (
      <Badge className="bg-red-100 text-red-800 border-red-200">غير مدفوع</Badge>
    );
  };

  const getStatusIcon = (isPaid: boolean) => {
    return isPaid ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    );
  };

  const handleQuickStatusUpdate = (invoice: DigitalInvoice, isPaid: boolean) => {
    updatePaymentStatusMutation.mutate({
      invoiceId: invoice.id,
      isPaid,
    });
  };

  // حساب الإحصائيات
  const stats = {
    total: filteredInvoices.length,
    paid: filteredInvoices.filter(i => i.isPaid).length,
    unpaid: filteredInvoices.filter(i => !i.isPaid).length,
    totalAmount: filteredInvoices.reduce((sum, i) => sum + parseFloat(i.totalAmount), 0),
    ourTotalShare: filteredInvoices.reduce((sum, i) => sum + i.distributionData.ourShare.amount, 0),
    totalIntermediaries: [
      ...filteredInvoices.flatMap(i => i.distributionData.mainIntermediary ? [i.distributionData.mainIntermediary] : []),
      ...filteredInvoices.flatMap(i => i.distributionData.additionalIntermediaries)
    ].reduce((acc, curr) => {
      const existing = acc.find(item => item.id === curr.id);
      if (existing) {
        existing.amount += curr.amount;
      } else {
        acc.push({ id: curr.id, name: curr.name, amount: curr.amount });
      }
      return acc;
    }, [] as Array<{ id: string; name: string; amount: number }>),
  };

  // تصدير التقرير
  const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
    setIsExporting(true);
    try {
      const params = new URLSearchParams({
        reportType: 'summary',
        invoiceType: 'digital',
        format,
        startDate: dateRange.start || '2020-01-01',
        endDate: dateRange.end || new Date().toISOString().split('T')[0],
        ...(statusFilter !== 'all' && { isPaid: statusFilter }),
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
        a.download = `digital-invoices-${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        
        toast({
          title: 'تم التصدير بنجاح',
          description: `تم تصدير سجل الفواتير الرقمية كـ ${format.toUpperCase()}`,
          variant: 'success',
        });
      } else {
        throw new Error('خطأ في التصدير');
      }
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: 'خطأ في التصدير',
        description: 'حدث خطأ أثناء تصدير التقرير',
        variant: 'error',
      });
    } finally {
      setIsExporting(false);
    }
  };

  if (!hasPermission('view_invoices')) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Calculator className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p>ليس لديك صلاحية لعرض الفواتير</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* العنوان الرئيسي */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">سجل الفواتير الرقمية</h1>
          <p className="text-gray-600 mt-2">سجل توزيع الأموال والعمولات بين الوسطاء</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            فلاتر
          </Button>
          
          <Button
            variant="outline"
            onClick={() => refetch()}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            تحديث
          </Button>

          {/* أزرار التصدير */}
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport('pdf')}
              disabled={isExporting}
              className="flex items-center gap-1"
            >
              <FileDown className="h-4 w-4" />
              PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport('excel')}
              disabled={isExporting}
              className="flex items-center gap-1"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Excel
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport('csv')}
              disabled={isExporting}
              className="flex items-center gap-1"
            >
              <FileText className="h-4 w-4" />
              CSV
            </Button>
          </div>
        </div>
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الفواتير</CardTitle>
            <Calculator className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">
              فاتورة رقمية
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">غير المدفوعة</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.unpaid}</div>
            <p className="text-xs text-muted-foreground">
              تحتاج لمتابعة
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المبالغ</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalAmount)}</div>
            <p className="text-xs text-muted-foreground">
              قيمة جميع الفواتير
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">نصيبنا الإجمالي</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(stats.ourTotalShare)}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalAmount > 0 ? ((stats.ourTotalShare / stats.totalAmount) * 100).toFixed(1) : 0}% من الإجمالي
            </p>
          </CardContent>
        </Card>
      </div>

      {/* شريط البحث والفلاتر */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col gap-4">
            {/* بحث عام */}
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="البحث في رقم الفاتورة أو اسم الوسيط..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                />
              </div>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="حالة الدفع" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الحالات</SelectItem>
                  <SelectItem value="true">مدفوعة</SelectItem>
                  <SelectItem value="false">غير مدفوعة</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* فلاتر متقدمة */}
            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">من تاريخ</label>
                  <Input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">إلى تاريخ</label>
                  <Input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* جدول الفواتير */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الفواتير الرقمية ({filteredInvoices.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calculator className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>لا توجد فواتير رقمية مطابقة للفلاتر</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم الفاتورة</TableHead>
                    <TableHead>المبلغ الأساسي</TableHead>
                    <TableHead>الوسيط الرئيسي</TableHead>
                    <TableHead>نصيبنا</TableHead>
                    <TableHead>حالة الدفع</TableHead>
                    <TableHead>تاريخ الإنشاء</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(invoice.isPaid)}
                          <span className="font-medium">
                            DIG-{invoice.id.slice(-8).toUpperCase()}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-bold">{formatCurrency(parseFloat(invoice.totalAmount))}</p>
                          <p className="text-sm text-gray-500">
                            بدون VAT: {formatCurrency(parseFloat(invoice.amountWithoutVat))}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {invoice.distributionData.mainIntermediary ? (
                          <div>
                            <p className="font-medium">{invoice.distributionData.mainIntermediary.name}</p>
                            <p className="text-sm text-gray-500">
                              {invoice.distributionData.mainIntermediary.percentage}% - 
                              {formatCurrency(invoice.distributionData.mainIntermediary.amount)}
                            </p>
                          </div>
                        ) : (
                          <span className="text-gray-500">بدون وسيط رئيسي</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-bold text-blue-600">
                            {formatCurrency(invoice.distributionData.ourShare.amount)}
                          </p>
                          <p className="text-sm text-gray-500">
                            {invoice.distributionData.ourShare.percentage.toFixed(1)}%
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(invoice.isPaid)}
                          {!invoice.isPaid && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleQuickStatusUpdate(invoice, true)}
                              className="h-6 px-2 text-xs text-green-600"
                            >
                              وضع علامة مدفوع
                            </Button>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-gray-500">
                          {formatDate(invoice.createdAt)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setSelectedInvoice(invoice)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>تفاصيل الفاتورة الرقمية</DialogTitle>
                              </DialogHeader>
                              {selectedInvoice && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <label className="text-sm font-medium text-gray-600">المبلغ الإجمالي</label>
                                      <p className="font-bold text-lg">{formatCurrency(parseFloat(selectedInvoice.totalAmount))}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-600">المبلغ بدون VAT</label>
                                      <p className="font-bold text-lg">{formatCurrency(parseFloat(selectedInvoice.amountWithoutVat))}</p>
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <h4 className="font-medium mb-2">توزيع الأموال</h4>
                                    <div className="space-y-2">
                                      {selectedInvoice.distributionData.mainIntermediary && (
                                        <div className="flex justify-between p-2 bg-blue-50 rounded">
                                          <span>{selectedInvoice.distributionData.mainIntermediary.name} (رئيسي)</span>
                                          <span className="font-medium">
                                            {formatCurrency(selectedInvoice.distributionData.mainIntermediary.amount)}
                                          </span>
                                        </div>
                                      )}
                                      
                                      {selectedInvoice.distributionData.additionalIntermediaries.map((item, index) => (
                                        <div key={index} className="flex justify-between p-2 bg-gray-50 rounded">
                                          <span>{item.name} (إضافي)</span>
                                          <span className="font-medium">{formatCurrency(item.amount)}</span>
                                        </div>
                                      ))}
                                      
                                      <div className="flex justify-between p-2 bg-green-50 rounded font-bold">
                                        <span>نصيبنا</span>
                                        <span className="text-green-600">
                                          {formatCurrency(selectedInvoice.distributionData.ourShare.amount)}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          
                          <Button size="sm" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ملخص الوسطاء */}
      {stats.totalIntermediaries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              ملخص نصيب الوسطاء
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stats.totalIntermediaries.map((intermediary) => (
                <div key={intermediary.id} className="p-4 border rounded-lg">
                  <h4 className="font-medium">{intermediary.name}</h4>
                  <p className="text-xl font-bold text-blue-600">
                    {formatCurrency(intermediary.amount)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}