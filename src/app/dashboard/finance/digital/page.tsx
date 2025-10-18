'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
} from '@/components/ui/dialog';
import { formatCurrency, formatDate } from '@/lib/utils';
import { 
  Calculator, 
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  AlertCircle,
  CheckCircle,
  Search,
  UserCheck,
  Wallet,
  Edit,
  Mail,
  Send,
  RefreshCw
} from 'lucide-react';

interface DigitalInvoice {
  id: string;
  invoiceAmount: string;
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
}

interface IntermediaryBalance {
  intermediaryId: string;
  intermediaryName: string;
  totalOwed: number;
  pendingAmount: number;
  paidAmount: number;
  invoiceCount: number;
}

export default function FinanceDigitalPage() {
  const [selectedInvoice, setSelectedInvoice] = useState<DigitalInvoice | null>(null);
  const [showInvoiceDialog, setShowInvoiceDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('false'); // غير مدفوعة بشكل افتراضي
  
  // Edit digital invoice states
  const [showEditDigitalDialog, setShowEditDigitalDialog] = useState(false);
  const [editingDigitalInvoice, setEditingDigitalInvoice] = useState<DigitalInvoice | null>(null);

  const { hasPermission } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // جلب الفواتير الرقمية
  const { data: invoices, isLoading } = useQuery<DigitalInvoice[]>({
    queryKey: ['finance-digital-invoices', statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') {
        params.append('isPaid', statusFilter);
      }
      
      const response = await fetch(`/api/invoices/digital?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      const result = await response.json();
      return result.data || [];
    },
  });

  // حساب أرصدة الوسطاء
  const { data: intermediaryBalances } = useQuery<IntermediaryBalance[]>({
    queryKey: ['intermediary-balances'],
    queryFn: async () => {
      const response = await fetch('/api/finance/intermediary-balances', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      const result = await response.json();
      return result.data || [];
    },
  });

  // تحديث حالة الدفع
  const markAsPaidMutation = useMutation({
    mutationFn: async (invoiceId: string) => {
      const response = await fetch(`/api/invoices/digital/${invoiceId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({ isPaid: true }),
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: () => {
      toast({
        title: 'تم تحديث الحالة',
        description: 'تم وضع علامة مدفوع على الفاتورة',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: ['finance-digital-invoices'] });
      queryClient.invalidateQueries({ queryKey: ['intermediary-balances'] });
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ في التحديث',
        description: error.message,
        variant: 'error',
      });
    },
  });

  // إعادة إرسال الفاتورة الرقمية
  const resendDigitalMutation = useMutation({
    mutationFn: async (invoiceId: string) => {
      const response = await fetch(`/api/invoices/digital/${invoiceId}/resend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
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
        title: 'تم إعادة الإرسال',
        description: 'تم إعادة إرسال الفاتورة الرقمية بنجاح',
        variant: 'success',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ في إعادة الإرسال',
        description: error.message,
        variant: 'error',
      });
    },
  });

  // تعديل الفاتورة الرقمية
  const editDigitalInvoiceMutation = useMutation({
    mutationFn: async (invoiceData: Partial<DigitalInvoice>) => {
      const response = await fetch(`/api/invoices/digital/${invoiceData.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify(invoiceData),
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: () => {
      toast({
        title: 'تم تعديل الفاتورة',
        description: 'تم حفظ التعديلات بنجاح',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: ['finance-digital-invoices'] });
      setShowEditDigitalDialog(false);
      setEditingDigitalInvoice(null);
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ في تعديل الفاتورة',
        description: error.message,
        variant: 'error',
      });
    },
  });

  // فلترة الفواتير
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

  // حساب الإحصائيات
  const stats = {
    totalUnpaid: filteredInvoices.filter(inv => !inv.isPaid).length,
    totalPaid: filteredInvoices.filter(inv => inv.isPaid).length,
    pendingAmount: filteredInvoices
      .filter(inv => !inv.isPaid)
      .reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0),
    ourTotalShare: filteredInvoices
      .reduce((sum, inv) => sum + inv.distributionData.ourShare.amount, 0),
    intermediariesTotalShare: filteredInvoices
      .reduce((sum, inv) => {
        const mainAmount = inv.distributionData.mainIntermediary?.amount || 0;
        const additionalAmount = inv.distributionData.additionalIntermediaries
          .reduce((subSum, item) => subSum + item.amount, 0);
        return sum + mainAmount + additionalAmount;
      }, 0),
  };

  const showInvoiceDetails = (invoice: DigitalInvoice) => {
    setSelectedInvoice(invoice);
    setShowInvoiceDialog(true);
  };

  const getStatusBadge = (isPaid: boolean) => {
    return isPaid ? (
      <Badge className="bg-green-100 text-green-800">مدفوع</Badge>
    ) : (
      <Badge className="bg-red-100 text-red-800">غير مدفوع</Badge>
    );
  };

  const openEditDigitalDialog = (invoice: DigitalInvoice) => {
    setEditingDigitalInvoice(invoice);
    setShowEditDigitalDialog(true);
  };

  const resendDigitalInvoice = (invoiceId: string) => {
    resendDigitalMutation.mutate(invoiceId);
  };

  if (!hasPermission('manage_finances')) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Calculator className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p>ليس لديك صلاحية لإدارة المالية</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* العنوان الرئيسي */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">المالية - فواتير رقمية</h1>
        <p className="text-gray-600 mt-2">إدارة توزيع الأموال ومتابعة أرصدة الوسطاء</p>
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">فواتير غير مدفوعة</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.totalUnpaid}</div>
            <p className="text-xs text-muted-foreground">
              تحتاج لمتابعة
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">مبالغ معلقة</CardTitle>
            <DollarSign className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{formatCurrency(stats.pendingAmount)}</div>
            <p className="text-xs text-muted-foreground">
              تحتاج لتوزيع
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
              نصيبنا من جميع الفواتير
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">نصيب الوسطاء</CardTitle>
            <Users className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.intermediariesTotalShare)}</div>
            <p className="text-xs text-muted-foreground">
              إجمالي نصيب الوسطاء
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* قائمة الفواتير */}
        <div className="lg:col-span-2 space-y-6">
          {/* فلاتر البحث */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-4">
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
                    <SelectItem value="false">غير مدفوعة</SelectItem>
                    <SelectItem value="true">مدفوعة</SelectItem>
                    <SelectItem value="all">جميع الحالات</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* جدول الفواتير */}
          <Card>
            <CardHeader>
              <CardTitle>فواتير رقمية تحتاج لمتابعة ({filteredInvoices.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : filteredInvoices.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>جميع الفواتير مدفوعة</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>رقم الفاتورة</TableHead>
                        <TableHead>المبلغ</TableHead>
                        <TableHead>الوسيط الرئيسي</TableHead>
                        <TableHead>نصيبنا</TableHead>
                        <TableHead>الحالة</TableHead>
                        <TableHead>الإجراء</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInvoices.map((invoice) => (
                        <TableRow key={invoice.id}>
                          <TableCell>
                            <span className="font-medium">
                              DIG-{invoice.id.slice(-8).toUpperCase()}
                            </span>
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
                                <p className="text-sm text-green-600">
                                  {formatCurrency(invoice.distributionData.mainIntermediary.amount)}
                                </p>
                              </div>
                            ) : (
                              <span className="text-gray-500">بدون وسيط</span>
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
                            {getStatusBadge(invoice.isPaid)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => showInvoiceDetails(invoice)}
                              >
                                عرض
                              </Button>
                              {!invoice.isPaid && (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={() => markAsPaidMutation.mutate(invoice.id)}
                                    disabled={markAsPaidMutation.isPending}
                                    className="bg-green-600 hover:bg-green-700"
                                  >
                                    وضع علامة مدفوع
                                  </Button>
                                  
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => openEditDigitalDialog(invoice)}
                                    className="flex items-center gap-1"
                                  >
                                    <Edit className="h-3 w-3" />
                                    تعديل
                                  </Button>
                                  
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => resendDigitalInvoice(invoice.id)}
                                    disabled={resendDigitalMutation.isPending}
                                    className="flex items-center gap-1"
                                  >
                                    <Mail className="h-3 w-3" />
                                    إعادة إرسال
                                  </Button>
                                </>
                              )}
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

        {/* أرصدة الوسطاء */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                أرصدة الوسطاء
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {intermediaryBalances?.map((balance) => (
                <div key={balance.intermediaryId} className="p-3 border rounded-lg">
                  <h4 className="font-medium">{balance.intermediaryName}</h4>
                  <div className="space-y-2 mt-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">إجمالي مستحق:</span>
                      <span className="font-medium">{formatCurrency(balance.totalOwed)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">مدفوع:</span>
                      <span className="font-medium text-green-600">{formatCurrency(balance.paidAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">متبقي:</span>
                      <span className="font-bold text-orange-600">{formatCurrency(balance.pendingAmount)}</span>
                    </div>
                    <div className="text-xs text-gray-500">
                      {balance.invoiceCount} فاتورة
                    </div>
                  </div>
                </div>
              )) || (
                <div className="text-center py-4 text-gray-500">
                  <p>لا توجد أرصدة وسطاء</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* نافذة تفاصيل الفاتورة */}
      <Dialog open={showInvoiceDialog} onOpenChange={setShowInvoiceDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تفاصيل الفاتورة الرقمية</DialogTitle>
          </DialogHeader>
          
          {selectedInvoice && (
            <div className="space-y-4">
              {/* معلومات عامة */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <label className="text-sm font-medium text-gray-600">رقم الفاتورة</label>
                  <p className="font-bold">DIG-{selectedInvoice.id.slice(-8).toUpperCase()}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">المبلغ الإجمالي</label>
                  <p className="font-bold text-lg">{formatCurrency(parseFloat(selectedInvoice.totalAmount))}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">المبلغ بدون VAT</label>
                  <p className="font-bold">{formatCurrency(parseFloat(selectedInvoice.amountWithoutVat))}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">ضريبة VAT</label>
                  <p className="font-bold">{formatCurrency(parseFloat(selectedInvoice.vatAmount))}</p>
                </div>
              </div>

              {/* توزيع الأموال */}
              <div>
                <h4 className="font-medium mb-3">توزيع الأموال</h4>
                <div className="space-y-2">
                  {selectedInvoice.distributionData.mainIntermediary && (
                    <div className="flex justify-between p-3 bg-blue-50 rounded">
                      <div>
                        <span className="font-medium">{selectedInvoice.distributionData.mainIntermediary.name}</span>
                        <Badge className="mr-2 text-xs">'رئيسي</Badge>
                      </div>
                      <div className="text-left">
                        <p className="font-bold">{formatCurrency(selectedInvoice.distributionData.mainIntermediary.amount)}</p>
                        <p className="text-sm text-gray-600">{selectedInvoice.distributionData.mainIntermediary.percentage}%</p>
                      </div>
                    </div>
                  )}
                  
                  {selectedInvoice.distributionData.additionalIntermediaries.map((item, index) => (
                    <div key={index} className="flex justify-between p-3 bg-gray-50 rounded">
                      <div>
                        <span className="font-medium">{item.name}</span>
                        <Badge variant="outline" className="mr-2 text-xs">إضافي</Badge>
                      </div>
                      <div className="text-left">
                        <p className="font-bold">{formatCurrency(item.amount)}</p>
                        <p className="text-sm text-gray-600">{item.percentage}%</p>
                      </div>
                    </div>
                  ))}
                  
                  <div className="flex justify-between p-3 bg-green-50 rounded font-bold">
                    <div>
                      <span>نصيبنا</span>
                    </div>
                    <div className="text-left">
                      <p className="text-green-600">{formatCurrency(selectedInvoice.distributionData.ourShare.amount)}</p>
                      <p className="text-sm text-gray-600">{selectedInvoice.distributionData.ourShare.percentage.toFixed(1)}%</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* معلومات إضافية */}
              <div className="flex items-center justify-between pt-4 border-t">
                <div>
                  <span className="text-sm text-gray-600">تاريخ الإنشاء:</span>
                  <p className="font-medium">{formatDate(selectedInvoice.createdAt)}</p>
                </div>
                <div>
                  {getStatusBadge(selectedInvoice.isPaid)}
                </div>
              </div>

              {!selectedInvoice.isPaid && (
                <div className="flex justify-end pt-4">
                  <Button
                    onClick={() => {
                      markAsPaidMutation.mutate(selectedInvoice.id);
                      setShowInvoiceDialog(false);
                    }}
                    disabled={markAsPaidMutation.isPending}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {markAsPaidMutation.isPending && (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    )}
                    وضع علامة مدفوع
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* نافذة تعديل الفاتورة الرقمية */}
      <Dialog open={showEditDigitalDialog} onOpenChange={setShowEditDigitalDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تعديل الفاتورة الرقمية</DialogTitle>
          </DialogHeader>
          
          {editingDigitalInvoice && (
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="font-medium">فاتورة: DIG-{editingDigitalInvoice.id.slice(-8).toUpperCase()}</p>
                <p className="text-sm text-gray-600">المبلغ الحالي: {formatCurrency(parseFloat(editingDigitalInvoice.totalAmount))}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editDigitalAmount">مبلغ الفاتورة (€) *</Label>
                  <Input
                    id="editDigitalAmount"
                    type="number"
                    step="0.01"
                    defaultValue={editingDigitalInvoice.invoiceAmount}
                    placeholder="0.00"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="editDigitalVat">نسبة الضريبة (%)</Label>
                  <Select defaultValue={editingDigitalInvoice.vatRate || '21'}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">0% - معفى</SelectItem>
                      <SelectItem value="9">9% - مخفض</SelectItem>
                      <SelectItem value="21">21% - عادي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">توزيع الأرباح</h4>
                
                {/* الوسيط الرئيسي */}
                {editingDigitalInvoice.distributionData.mainIntermediary && (
                  <div className="p-3 border rounded-lg">
                    <Label className="text-sm font-medium">الوسيط الرئيسي</Label>
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <Input
                        defaultValue={editingDigitalInvoice.distributionData.mainIntermediary.name}
                        placeholder="اسم الوسيط"
                      />
                      <Input
                        type="number"
                        step="0.1"
                        defaultValue={editingDigitalInvoice.distributionData.mainIntermediary.percentage}
                        placeholder="النسبة %"
                      />
                    </div>
                  </div>
                )}

                {/* نصيبنا */}
                <div className="p-3 border rounded-lg">
                  <Label className="text-sm font-medium">نصيبنا</Label>
                  <div className="mt-2">
                    <Input
                      type="number"
                      step="0.1"
                      defaultValue={editingDigitalInvoice.distributionData.ourShare.percentage}
                      placeholder="النسبة %"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowEditDigitalDialog(false)}
                >
                  إلغاء
                </Button>
                <Button
                  onClick={() => {
                    // Handle edit logic here
                    toast({
                      title: 'قيد التطوير',
                      description: 'وظيفة تعديل الفواتير الرقمية قيد التطوير',
                      variant: 'default',
                    });
                  }}
                  disabled={editDigitalInvoiceMutation.isPending}
                  className="flex items-center gap-2"
                >
                  {editDigitalInvoiceMutation.isPending && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  )}
                  <Send className="h-4 w-4" />
                  حفظ وإعادة إرسال
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}