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
  Download,
  Eye,
  Edit,
  Mail,
  MoreHorizontal,
  FileText,
  Calendar,
  DollarSign,
  Users,
  AlertCircle,
  CheckCircle,
  Clock,
  RefreshCw,
  FileSpreadsheet,
  FileDown
} from 'lucide-react';

interface PDFInvoice {
  id: string;
  invoiceNumber: string;
  invoiceAmount: string;
  vatAmount: string;
  totalAmount: string;
  paymentStatus: 'paid' | 'unpaid' | 'partial';
  paidAmount: string;
  isEmailSent: boolean;
  createdAt: string;
  companyName: string;
  clientName: string;
  clientEmail: string;
  intermediaryName?: string;
}

export default function PDFInvoicesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [clientFilter, setClientFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedInvoice, setSelectedInvoice] = useState<PDFInvoice | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const { hasPermission } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // جلب الفواتير
  const { data: invoices, isLoading, refetch } = useQuery<PDFInvoice[]>({
    queryKey: ['pdf-invoices', statusFilter, clientFilter, dateRange],
    queryFn: async () => {
      const params = new URLSearchParams();
      
      // تصفية الفواتير المكتملة فقط (في سجل الأرشيف)
      if (statusFilter === 'all') {
        params.append('status', 'archived'); // الفواتير المكتملة
      } else if (statusFilter === 'paid') {
        params.append('status', 'archived'); // نفس الشيء للمدفوعة
      } else {
        // للحالات الأخرى، إظهار الفواتير بحالة معينة ولكن ليست مكتملة
        params.append('status', statusFilter);
      }
      
      if (clientFilter !== 'all') params.append('clientId', clientFilter);
      if (dateRange.start) params.append('startDate', dateRange.start);
      if (dateRange.end) params.append('endDate', dateRange.end);

      const response = await fetch(`/api/invoices/pdf?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      const result = await response.json();
      return result.data || [];
    },
  });

  // جلب قائمة العملاء للفلترة
  const { data: clients } = useQuery({
    queryKey: ['clients-for-filter'],
    queryFn: async () => {
      const response = await fetch('/api/clients', {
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
    mutationFn: async ({ invoiceId, status, amount }: { invoiceId: string; status: string; amount?: number }) => {
      const response = await fetch(`/api/invoices/pdf/${invoiceId}/payment`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({ status, amount }),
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
      queryClient.invalidateQueries({ queryKey: ['pdf-invoices'] });
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ في التحديث',
        description: error.message,
        variant: 'error',
      });
    },
  });

  // إعادة إرسال البريد
  const resendEmailMutation = useMutation({
    mutationFn: async (invoiceId: string) => {
      const response = await fetch(`/api/invoices/pdf/${invoiceId}/email`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: () => {
      toast({
        title: 'تم إرسال البريد',
        description: 'تم إرسال الفاتورة بالبريد الإلكتروني',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: ['pdf-invoices'] });
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ في الإرسال',
        description: error.message,
        variant: 'error',
      });
    },
  });

  // فلترة الفواتير حسب البحث
  const filteredInvoices = invoices?.filter(invoice =>
    invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.companyName.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800 border-green-200">مدفوعة</Badge>;
      case 'partial':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">دفع جزئي</Badge>;
      case 'unpaid':
        return <Badge className="bg-red-100 text-red-800 border-red-200">غير مدفوعة</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'partial':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'unpaid':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const handleQuickStatusUpdate = (invoice: PDFInvoice, newStatus: string) => {
    if (newStatus === 'paid') {
      updatePaymentStatusMutation.mutate({
        invoiceId: invoice.id,
        status: newStatus,
        amount: parseFloat(invoice.totalAmount),
      });
    } else {
      updatePaymentStatusMutation.mutate({
        invoiceId: invoice.id,
        status: newStatus,
      });
    }
  };

  // حساب الإحصائيات
  const stats = {
    total: filteredInvoices.length,
    paid: filteredInvoices.filter(i => i.paymentStatus === 'paid').length,
    unpaid: filteredInvoices.filter(i => i.paymentStatus === 'unpaid').length,
    partial: filteredInvoices.filter(i => i.paymentStatus === 'partial').length,
    totalAmount: filteredInvoices.reduce((sum, i) => sum + parseFloat(i.totalAmount), 0),
    paidAmount: filteredInvoices.reduce((sum, i) => sum + parseFloat(i.paidAmount || '0'), 0),
  };

  // تصدير التقرير
  const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
    setIsExporting(true);
    try {
      const params = new URLSearchParams({
        reportType: 'summary',
        invoiceType: 'real',
        format,
        startDate: dateRange.start || '2020-01-01',
        endDate: dateRange.end || new Date().toISOString().split('T')[0],
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(clientFilter !== 'all' && { clientId: clientFilter }),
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
        a.download = `real-invoices-${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        
        toast({
          title: 'تم التصدير بنجاح',
          description: `تم تصدير سجل الفواتير الحقيقية كـ ${format.toUpperCase()}`,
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
        <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p>ليس لديك صلاحية لعرض الفواتير</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* العنوان الرئيسي */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">سجل الفواتير PDF</h1>
          <p className="text-gray-600 mt-2">ارشيف وإدارة جميع فواتير PDF المُنشأة</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            فلاتر متقدمة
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
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">
              فاتورة مُنشأة
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الفواتير غير المدفوعة</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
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
            <CardTitle className="text-sm font-medium">المبالغ المحصلة</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.paidAmount)}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalAmount > 0 ? ((stats.paidAmount / stats.totalAmount) * 100).toFixed(1) : 0}% من الإجمالي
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
                  placeholder="البحث في رقم الفاتورة، اسم العميل، أو الشركة..."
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
                  <SelectItem value="paid">مدفوعة</SelectItem>
                  <SelectItem value="partial">دفع جزئي</SelectItem>
                  <SelectItem value="unpaid">غير مدفوعة</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* فلاتر متقدمة */}
            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">فلترة حسب العميل</label>
                  <Select value={clientFilter} onValueChange={setClientFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="جميع العملاء" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع العملاء</SelectItem>
                      {clients?.map((client: any) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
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
          <CardTitle>قائمة الفواتير ({filteredInvoices.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>لا توجد فواتير مطابقة للفلاتر</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم الفاتورة</TableHead>
                    <TableHead>العميل</TableHead>
                    <TableHead>الشركة</TableHead>
                    <TableHead>المبلغ</TableHead>
                    <TableHead>حالة الدفع</TableHead>
                    <TableHead>البريد</TableHead>
                    <TableHead>تاريخ الإنشاء</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(invoice.paymentStatus)}
                          <span className="font-medium">{invoice.invoiceNumber}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{invoice.clientName}</p>
                          {invoice.clientEmail && (
                            <p className="text-sm text-gray-500">{invoice.clientEmail}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{invoice.companyName}</p>
                          {invoice.intermediaryName && (
                            <p className="text-sm text-gray-500">عبر: {invoice.intermediaryName}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-bold">{formatCurrency(parseFloat(invoice.totalAmount))}</p>
                          {invoice.paymentStatus === 'partial' && (
                            <p className="text-sm text-green-600">
                              مدفوع: {formatCurrency(parseFloat(invoice.paidAmount || '0'))}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(invoice.paymentStatus)}
                          {invoice.paymentStatus !== 'paid' && (
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleQuickStatusUpdate(invoice, 'partial')}
                                className="h-6 px-2 text-xs"
                              >
                                جزئي
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleQuickStatusUpdate(invoice, 'paid')}
                                className="h-6 px-2 text-xs text-green-600"
                              >
                                مدفوع
                              </Button>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {invoice.isEmailSent ? (
                            <Badge variant="secondary" className="text-xs">تم الإرسال</Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">لم يرسل</Badge>
                          )}
                          {invoice.clientEmail && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => resendEmailMutation.mutate(invoice.id)}
                              className="h-6 w-6 p-0"
                            >
                              <Mail className="h-3 w-3" />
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
                            <DialogContent className="max-w-4xl">
                              <DialogHeader>
                                <DialogTitle>تفاصيل الفاتورة {selectedInvoice?.invoiceNumber}</DialogTitle>
                              </DialogHeader>
                              {/* TODO: عرض تفاصيل الفاتورة */}
                              <div className="p-4">
                                <p>هنا سيتم عرض تفاصيل الفاتورة ومعاينتها</p>
                              </div>
                            </DialogContent>
                          </Dialog>
                          
                          <Button size="sm" variant="ghost">
                            <Download className="h-4 w-4" />
                          </Button>
                          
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
    </div>
  );
}