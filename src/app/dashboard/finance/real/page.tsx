'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  Wallet, 
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  AlertCircle,
  CheckCircle,
  Building2,
  CreditCard,
  Search,
  Edit,
  Mail,
  RefreshCw
} from 'lucide-react';

interface PDFInvoice {
  id: string;
  invoiceNumber: string;
  totalAmount: string;
  invoiceAmount: string;
  vatAmount: string;
  vatRate: string;
  paidAmount: string;
  paymentStatus: 'paid' | 'unpaid' | 'partial';
  clientName: string;
  companyName: string;
  intermediaryName?: string;
  createdAt: string;
  ourProfit?: string;
  theirAmount?: string;
  ourPercentage?: string;
  theirPercentage?: string;
  amountWithoutVat?: string;
  invoiceData?: any;
}

interface PaymentTransaction {
  id: string;
  invoiceId: string;
  amount: string;
  paymentMethod: string;
  paymentType: string;
  transactionDate: string;
  notes?: string;
  createdAt: string;
}

interface CompanyBalance {
  companyId: string;
  companyName: string;
  totalReceived: number;
  totalCommission: number;
  availableBalance: number;
  pendingAmount: number;
}

export default function FinanceRealPage() {
  const [selectedInvoice, setSelectedInvoice] = useState<PDFInvoice | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bank');
  const [paymentType, setPaymentType] = useState<'bank' | 'cash'>('bank');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Edit invoice states
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<PDFInvoice | null>(null);

  const { hasPermission } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // جلب الفواتير غير المدفوعة والجزئية
  const { data: invoices, isLoading } = useQuery<PDFInvoice[]>({
    queryKey: ['finance-invoices', statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      
      // تحديد نوع الفواتير المطلوبة
      if (statusFilter === 'all') {
        params.append('status', 'pending'); // الفواتير التي تحتاج تسوية
      } else {
        params.append('status', statusFilter);
      }
      
      const response = await fetch(`/api/invoices/pdf?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      const result = await response.json();
      return result.data || [];
    },
  });

  // تسجيل دفعة
  const recordPaymentMutation = useMutation({
    mutationFn: async (paymentData: {
      invoiceId: string;
      amount: number;
      paymentMethod: string;
      paymentType: 'bank' | 'cash';
      notes?: string;
    }) => {
      const response = await fetch('/api/finance/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify(paymentData),
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: () => {
      toast({
        title: 'تم تسجيل الدفعة',
        description: 'تم تسجيل الدفعة بنجاح وتحديث الحسابات',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: ['finance-invoices'] });
      setShowPaymentDialog(false);
      setSelectedInvoice(null);
      setPaymentAmount('');
      setPaymentNotes('');
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ في تسجيل الدفعة',
        description: error.message,
        variant: 'error',
      });
    },
  });

  // تعديل الفاتورة
  const editInvoiceMutation = useMutation({
    mutationFn: async (invoiceData: {
      id: string;
      invoiceAmount?: number;
      vatRate?: number;
      ourPercentage?: number;
      theirPercentage?: number;
      description?: string;
      notes?: string;
    }) => {
      const response = await fetch(`/api/invoices/pdf/${invoiceData.id}`, {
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
        description: 'تم حفظ التعديلات بنجاح وإعادة حساب القيم',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: ['finance-invoices'] });
      setShowEditDialog(false);
      setEditingInvoice(null);
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ في تعديل الفاتورة',
        description: error.message,
        variant: 'error',
      });
    },
  });

  const handleRecordPayment = () => {
    if (!selectedInvoice || !paymentAmount) return;

    const amount = parseFloat(paymentAmount);
    const remainingAmount = parseFloat(selectedInvoice.totalAmount) - parseFloat(selectedInvoice.paidAmount || '0');

    if (amount <= 0 || amount > remainingAmount) {
      toast({
        title: 'مبلغ غير صحيح',
        description: 'يجب أن يكون المبلغ بين 0 و المبلغ المتبقي',
        variant: 'error',
      });
      return;
    }

    recordPaymentMutation.mutate({
      invoiceId: selectedInvoice.id,
      amount,
      paymentMethod,
      paymentType,
      notes: paymentNotes || undefined,
    });
  };

  const openPaymentDialog = (invoice: PDFInvoice) => {
    setSelectedInvoice(invoice);
    
    // حساب المبلغ المقترح حسب نوع الدفع للمبلغ الكامل المتبقي
    const totalAmount = parseFloat(invoice.totalAmount);
    const paidAmount = parseFloat(invoice.paidAmount || '0');
    const remainingAmount = totalAmount - paidAmount;
    const vatRate = parseFloat(invoice.vatRate || '21');
    const ourPercentage = parseFloat(invoice.ourPercentage || '0');
    const theirPercentage = parseFloat(invoice.theirPercentage || '0');

    // حساب نسبة الباقي من الفاتورة
    const remainingRatio = remainingAmount / totalAmount;
    
    // الحسابات للمبلغ المتبقي
    const remainingAmountWithoutVat = remainingAmount / (1 + vatRate / 100);
    const remainingVatAmount = remainingAmount - remainingAmountWithoutVat;
    
    // حساب الأرباح مباشرة من الضريبة (وليس نسبة من مجموع)
    const ourProfitFromRemaining = (remainingVatAmount * ourPercentage) / 100;
    const theirProfitFromRemaining = (remainingVatAmount * theirPercentage) / 100;

    let suggestedAmount = 0;
    if (paymentType === 'bank') {
      // الدفع البنكي: الوسيط يحتاج المبلغ الأساسي + نصيبه من المتبقي
      suggestedAmount = remainingAmountWithoutVat + theirProfitFromRemaining;
    } else {
      // الدفع النقدي: نحن نطالب الوسيط بربحنا من المتبقي
      suggestedAmount = ourProfitFromRemaining;
    }

    setPaymentAmount(suggestedAmount.toFixed(2));
    setShowPaymentDialog(true);
  };

  const openEditDialog = (invoice: PDFInvoice) => {
    setEditingInvoice(invoice);
    setShowEditDialog(true);
  };

  // فلترة الفواتير
  const filteredInvoices = invoices?.filter(invoice =>
    invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.companyName.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  // حساب الإحصائيات
  const stats = {
    pendingAmount: filteredInvoices.reduce((sum, inv) => {
      const remaining = parseFloat(inv.totalAmount) - parseFloat(inv.paidAmount || '0');
      return sum + remaining;
    }, 0),
    partialCount: filteredInvoices.filter(inv => inv.paymentStatus === 'partial').length,
    unpaidCount: filteredInvoices.filter(inv => inv.paymentStatus === 'unpaid').length,
    ourTotalProfit: filteredInvoices.reduce((sum, inv) => sum + parseFloat(inv.ourProfit || '0'), 0),
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800">مدفوعة</Badge>;
      case 'partial':
        return <Badge className="bg-yellow-100 text-yellow-800">دفع جزئي</Badge>;
      default:
        return <Badge className="bg-red-100 text-red-800">غير مدفوعة</Badge>;
    }
  };

  if (!hasPermission('manage_finances')) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Wallet className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p>ليس لديك صلاحية لإدارة المالية</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* العنوان الرئيسي */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">💰 إدارة مدفوعات الفواتير الحقيقية</h1>
        <p className="text-gray-600 mt-2">نظام متقدم لتسوية المدفوعات مع الحسابات المعقدة للقيمة المضافة</p>
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">مبالغ معلقة</CardTitle>
            <AlertCircle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{formatCurrency(stats.pendingAmount)}</div>
            <p className="text-xs text-muted-foreground">تحتاج لتسوية</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">فواتير جزئية</CardTitle>
            <FileText className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.partialCount}</div>
            <p className="text-xs text-muted-foreground">دفع جزئي</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">فواتير غير مدفوعة</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.unpaidCount}</div>
            <p className="text-xs text-muted-foreground">تحتاج لمتابعة</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي أرباحنا</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.ourTotalProfit)}</div>
            <p className="text-xs text-muted-foreground">من الفواتير المعلقة</p>
          </CardContent>
        </Card>
      </div>

      {/* فلاتر البحث */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="البحث في رقم الفاتورة، العميل، أو الشركة..."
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
                <SelectItem value="all">تحتاج تسوية</SelectItem>
                <SelectItem value="unpaid">غير مدفوعة</SelectItem>
                <SelectItem value="partial">دفع جزئي</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* جدول الفواتير المحدث */}
      <Card>
        <CardHeader>
          <CardTitle>💳 فواتير تحتاج لتسوية ({filteredInvoices.length})</CardTitle>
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
                    <TableHead>العميل/الوسيط</TableHead>
                    <TableHead>الحسابات</TableHead>
                    <TableHead>النسب والأرباح</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الإجراء</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvoices.map((invoice) => {
                    const remainingAmount = parseFloat(invoice.totalAmount) - parseFloat(invoice.paidAmount || '0');
                    const vatRate = parseFloat(invoice.vatRate || '21');
                    const ourPercentage = parseFloat(invoice.ourPercentage || '0');
                    const theirPercentage = parseFloat(invoice.theirPercentage || '0');
                    
                    return (
                      <TableRow key={invoice.id}>
                        <TableCell>
                          <div>
                            <span className="font-medium">{invoice.invoiceNumber}</span>
                            <p className="text-xs text-gray-500 mt-1">
                              {formatDate(invoice.createdAt)}
                            </p>
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <div>
                            <p className="font-medium">{invoice.clientName}</p>
                            <p className="text-sm text-gray-500">{invoice.companyName}</p>
                            {invoice.intermediaryName && (
                              <p className="text-xs text-blue-600">عبر: {invoice.intermediaryName}</p>
                            )}
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span>الإجمالي:</span>
                              <span className="font-bold">{formatCurrency(parseFloat(invoice.totalAmount))}</span>
                            </div>
                            {invoice.paymentStatus === 'partial' && (
                              <div className="flex justify-between text-sm text-green-600">
                                <span>مدفوع:</span>
                                <span className="font-medium">{formatCurrency(parseFloat(invoice.paidAmount || '0'))}</span>
                              </div>
                            )}
                            <div className="flex justify-between text-sm text-orange-600">
                              <span>المتبقي:</span>
                              <span className="font-bold">{formatCurrency(remainingAmount)}</span>
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              ضريبة: {vatRate === -1 ? 'فيرلخت' : `${vatRate}%`}
                            </div>
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <div className="space-y-1">
                            {ourPercentage > 0 || theirPercentage > 0 ? (
                              <>
                                <div className="flex justify-between text-sm">
                                  <span className="text-green-700">نحن:</span>
                                  <span className="font-medium text-green-700">
                                    {ourPercentage}% = {formatCurrency(parseFloat(invoice.ourProfit || '0'))}
                                  </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-blue-700">هم:</span>
                                  <span className="font-medium text-blue-700">
                                    {theirPercentage}% = {formatCurrency(parseFloat(invoice.theirAmount || '0'))}
                                  </span>
                                </div>
                              </>
                            ) : (
                              <div className="text-xs text-gray-500">
                                لم يتم تحديد النسب
                              </div>
                            )}
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            {getStatusBadge(invoice.paymentStatus)}
                            {invoice.paymentStatus === 'unpaid' && (
                              <Badge variant="outline" className="text-xs">
                                تحتاج تسوية
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <Button
                              size="sm"
                              onClick={() => openPaymentDialog(invoice)}
                              className="flex items-center gap-1 text-xs"
                            >
                              <DollarSign className="h-3 w-3" />
                              تسجيل دفعة
                            </Button>
                            
                            {/* إخفاء زر التعديل بعد أي دفعة */}
                            {parseFloat(invoice.paidAmount || '0') === 0 && (
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => openEditDialog(invoice)}
                                  className="flex items-center gap-1 text-xs flex-1"
                                >
                                  <Edit className="h-3 w-3" />
                                  تعديل
                                </Button>
                                
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="flex items-center gap-1 text-xs"
                                >
                                  <Mail className="h-3 w-3" />
                                </Button>
                              </div>
                            )}
                            
                            {/* إشعار عدم إمكانية التعديل بعد الدفع */}
                            {parseFloat(invoice.paidAmount || '0') > 0 && (
                              <div className="text-xs text-gray-500 mt-1 p-2 bg-yellow-50 rounded border border-yellow-200">
                                🔒 لا يمكن التعديل بعد الدفع
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* نافذة تسجيل الدفعة */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>💳 تسجيل دفعة متقدمة</DialogTitle>
          </DialogHeader>
          
          {selectedInvoice && (
            <div className="space-y-6">
              {/* معلومات الفاتورة */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="font-medium text-lg">فاتورة: {selectedInvoice.invoiceNumber}</p>
                <p className="text-sm text-gray-600">العميل: {selectedInvoice.clientName}</p>
                <p className="text-sm text-gray-600">الشركة: {selectedInvoice.companyName}</p>
                {selectedInvoice.intermediaryName && (
                  <p className="text-sm text-gray-600">الوسيط: {selectedInvoice.intermediaryName}</p>
                )}
              </div>

              {/* الحسابات المعقدة - محدثة للدفع الجزئي */}
              {(() => {
                const totalAmount = parseFloat(selectedInvoice.totalAmount);
                const paidAmount = parseFloat(selectedInvoice.paidAmount || '0');
                const remainingAmount = totalAmount - paidAmount;
                const vatRate = parseFloat(selectedInvoice.vatRate || '21');
                const ourPercentage = parseFloat(selectedInvoice.ourPercentage || '0');
                const theirPercentage = parseFloat(selectedInvoice.theirPercentage || '0');

                // حسابات المبلغ الكامل للمرجع
                const totalAmountWithoutVat = totalAmount / (1 + vatRate / 100);
                const totalVatAmount = totalAmount - totalAmountWithoutVat;
                
                // حسابات المبلغ المتبقي
                const remainingAmountWithoutVat = remainingAmount / (1 + vatRate / 100);
                const remainingVatAmount = remainingAmount - remainingAmountWithoutVat;
                
                // حساب الأرباح مباشرة من الضريبة
                const ourTotalProfit = (totalVatAmount * ourPercentage) / 100;
                const theirTotalProfit = (totalVatAmount * theirPercentage) / 100;

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* تفاصيل الحسابات الإجمالية */}
                    <div className="p-4 border rounded-lg bg-blue-50">
                      <h4 className="font-semibold text-blue-800 mb-3">📊 إجمالي الفاتورة</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>إجمالي الفاتورة:</span>
                          <span className="font-medium">{formatCurrency(totalAmount)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>المبلغ بدون ضريبة:</span>
                          <span className="font-medium">{formatCurrency(totalAmountWithoutVat)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>القيمة المضافة ({vatRate}%):</span>
                          <span className="font-medium">{formatCurrency(totalVatAmount)}</span>
                        </div>
                        <hr className="my-2" />
                        <div className="flex justify-between text-green-700">
                          <span>إجمالي نصيبنا ({ourPercentage}%):</span>
                          <span className="font-bold">{formatCurrency(ourTotalProfit)}</span>
                        </div>
                        <div className="flex justify-between text-blue-700">
                          <span>إجمالي نصيبهم ({theirPercentage}%):</span>
                          <span className="font-bold">{formatCurrency(theirTotalProfit)}</span>
                        </div>
                        {paidAmount > 0 && (
                          <>
                            <hr className="my-2" />
                            <div className="flex justify-between text-green-600">
                              <span>المدفوع سابقاً:</span>
                              <span className="font-medium">{formatCurrency(paidAmount)}</span>
                            </div>
                            <div className="flex justify-between text-orange-600 font-semibold">
                              <span>المتبقي:</span>
                              <span>{formatCurrency(remainingAmount)}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* نوع الدفع والحسابات - محدث للدفع الجزئي */}
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-semibold mb-3">💰 نوع الدفع</h4>
                      
                      <div className="space-y-3">
                        <Select value={paymentType} onValueChange={(value: 'bank' | 'cash') => {
                          setPaymentType(value);
                          // إعادة حساب المبلغ المقترح بناءً على المتبقي
                          const currentPaymentAmount = parseFloat(paymentAmount) || remainingAmount;
                          const paymentAmountWithoutVat = currentPaymentAmount / (1 + vatRate / 100);
                          const paymentVatAmount = currentPaymentAmount - paymentAmountWithoutVat;
                          
                          let suggestedAmount = 0;
                          if (value === 'bank') {
                            const theirProfitFromPayment = (paymentVatAmount * theirPercentage) / 100;
                            suggestedAmount = paymentAmountWithoutVat + theirProfitFromPayment;
                          } else {
                            const ourProfitFromPayment = (paymentVatAmount * ourPercentage) / 100;
                            suggestedAmount = ourProfitFromPayment;
                          }
                          setPaymentAmount(suggestedAmount.toFixed(2));
                        }}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="bank">
                              <div className="flex items-center gap-2">
                                <CreditCard className="h-4 w-4" />
                                دفع بنكي
                              </div>
                            </SelectItem>
                            <SelectItem value="cash">
                              <div className="flex items-center gap-2">
                                <Wallet className="h-4 w-4" />
                                دفع نقدي
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>

                        {/* عرض المبلغ حسب نوع الدفع */}
                        <div className={`p-3 rounded-lg ${paymentType === 'bank' ? 'bg-blue-50 border-blue-200' : 'bg-green-50 border-green-200'} border`}>
                          {(() => {
                            const currentPaymentAmount = parseFloat(paymentAmount) || 0;
                            const paymentAmountWithoutVat = currentPaymentAmount / (1 + vatRate / 100);
                            const paymentVatAmount = currentPaymentAmount - paymentAmountWithoutVat;
                            const ourProfitFromThisPayment = (paymentVatAmount * ourPercentage) / 100;
                            const theirProfitFromThisPayment = (paymentVatAmount * theirPercentage) / 100;

                            if (paymentType === 'bank') {
                              return (
                                <div>
                                  <p className="text-sm text-blue-700 mb-2">
                                    🏦 <strong>الدفع البنكي:</strong> نحن استلمنا {formatCurrency(currentPaymentAmount)} في حسابنا البنكي
                                  </p>
                                  <div className="text-xs space-y-1 text-gray-600">
                                    <div>• ✅ أرباحنا تُسجل فوراً: <span className="text-green-600 font-semibold">{formatCurrency(ourProfitFromThisPayment)}</span></div>
                                    <div>• 💳 ندفع للوسيط: <span className="text-blue-600 font-semibold">{formatCurrency(paymentAmountWithoutVat + theirProfitFromThisPayment)}</span></div>
                                    <div className="text-gray-500 ml-3">↳ ({formatCurrency(paymentAmountWithoutVat)} مبلغ أساسي + {formatCurrency(theirProfitFromThisPayment)} نصيبه)</div>
                                  </div>
                                </div>
                              );
                            } else {
                              return (
                                <div>
                                  <p className="text-sm text-green-700 mb-2">
                                    💵 <strong>الدفع النقدي:</strong> الوسيط استلم {formatCurrency(currentPaymentAmount)} نقداً مباشرة من العميل
                                  </p>
                                  <div className="text-xs space-y-1 text-gray-600">
                                    <div>• ✅ أرباحنا تُسجل فوراً: <span className="text-green-600 font-semibold">{formatCurrency(ourProfitFromThisPayment)}</span></div>
                                    <div>• 💰 نطالب الوسيط بـ: <span className="text-orange-600 font-semibold">{formatCurrency(ourProfitFromThisPayment)}</span></div>
                                    <div className="text-gray-500 ml-3">↳ (نصيبنا فقط - لأنه استلم المال)</div>
                                  </div>
                                </div>
                              );
                            }
                          })()}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* حقول الإدخال */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">مبلغ الدفعة (€) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="method">طريقة الدفع *</Label>
                  <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bank">حوالة بنكية</SelectItem>
                      <SelectItem value="cash">نقدي</SelectItem>
                      <SelectItem value="card">بطاقة بنكية</SelectItem>
                      <SelectItem value="other">أخرى</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">ملاحظات (اختياري)</Label>
                <Textarea
                  id="notes"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="ملاحظات أو معلومات إضافية"
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowPaymentDialog(false)}
                >
                  إلغاء
                </Button>
                <Button
                  onClick={handleRecordPayment}
                  disabled={!paymentAmount || recordPaymentMutation.isPending}
                >
                  {recordPaymentMutation.isPending && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  )}
                  تسجيل الدفعة
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* نافذة تعديل الفاتورة */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>📝 تعديل الفاتورة</DialogTitle>
          </DialogHeader>
          
          {editingInvoice && (
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              
              const updateData = {
                id: editingInvoice.id,
                invoiceAmount: parseFloat(formData.get('invoiceAmount') as string),
                vatRate: parseFloat(formData.get('vatRate') as string),
                ourPercentage: parseFloat(formData.get('ourPercentage') as string) || undefined,
                theirPercentage: parseFloat(formData.get('theirPercentage') as string) || undefined,
                description: formData.get('description') as string,
                notes: formData.get('notes') as string,
              };
              
              editInvoiceMutation.mutate(updateData);
            }} className="space-y-6">
              
              {/* معلومات الفاتورة */}
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="font-medium text-lg">فاتورة: {editingInvoice.invoiceNumber}</p>
                <p className="text-sm text-gray-600">العميل: {editingInvoice.clientName}</p>
                <p className="text-sm text-gray-600">الشركة: {editingInvoice.companyName}</p>
                {editingInvoice.intermediaryName && (
                  <p className="text-sm text-gray-600">الوسيط: {editingInvoice.intermediaryName}</p>
                )}
                {parseFloat(editingInvoice.paidAmount || '0') > 0 && (
                  <div className="mt-2 p-3 bg-red-100 rounded border border-red-300">
                    <p className="text-sm text-red-800 font-medium">
                      🚫 لا يمكن تعديل هذه الفاتورة - تم دفع {formatCurrency(parseFloat(editingInvoice.paidAmount))} منها
                    </p>
                    <p className="text-xs text-red-600 mt-1">
                      التعديل متاح فقط قبل تسجيل أي دفعة (حتى لو جزئية)
                    </p>
                  </div>
                )}
              </div>

              {/* الحسابات الأساسية */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="invoiceAmount">مبلغ الفاتورة الأساسي (€) *</Label>
                  <Input
                    id="invoiceAmount"
                    name="invoiceAmount"
                    type="number"
                    step="0.01"
                    defaultValue={editingInvoice.invoiceAmount || editingInvoice.totalAmount}
                    placeholder="0.00"
                    required
                    disabled={parseFloat(editingInvoice.paidAmount || '0') > 0}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vatRate">نسبة الضريبة (%)</Label>
                  <Select 
                    name="vatRate" 
                    defaultValue={editingInvoice.vatRate || '21'}
                    disabled={parseFloat(editingInvoice.paidAmount || '0') > 0}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="-1">فيرلخت (Verlicht)</SelectItem>
                      <SelectItem value="0">0% - معفى</SelectItem>
                      <SelectItem value="9">9% - مخفض</SelectItem>
                      <SelectItem value="21">21% - عادي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>إجمالي الفاتورة الحالي</Label>
                  <div className="p-2 bg-gray-100 rounded border">
                    <span className="font-bold text-lg">
                      {formatCurrency(parseFloat(editingInvoice.totalAmount))}
                    </span>
                  </div>
                </div>
              </div>

              {/* النسب والتوزيع */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 border rounded-lg bg-green-50">
                  <h4 className="font-semibold text-green-800 mb-3">💰 توزيع الأرباح</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="ourPercentage">نسبتنا (%)</Label>
                      <Input
                        id="ourPercentage"
                        name="ourPercentage"
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        defaultValue={editingInvoice.ourPercentage || '0'}
                        placeholder="0"
                        disabled={parseFloat(editingInvoice.paidAmount || '0') > 0}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="theirPercentage">نسبتهم (%)</Label>
                      <Input
                        id="theirPercentage"
                        name="theirPercentage"
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        defaultValue={editingInvoice.theirPercentage || '0'}
                        placeholder="0"
                        disabled={parseFloat(editingInvoice.paidAmount || '0') > 0}
                      />
                    </div>
                  </div>
                  
                  {/* عرض الأرباح الحالية */}
                  <div className="mt-3 p-3 bg-green-100 rounded border">
                    <div className="text-sm space-y-1">
                      <div className="flex justify-between">
                        <span>ربحنا الحالي:</span>
                        <span className="font-medium">
                          {formatCurrency(parseFloat(editingInvoice.ourProfit || '0'))}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>ربحهم الحالي:</span>
                        <span className="font-medium">
                          {formatCurrency(parseFloat(editingInvoice.theirAmount || '0'))}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 border rounded-lg bg-blue-50">
                  <h4 className="font-semibold text-blue-800 mb-3">📊 تفاصيل الحسابات</h4>
                  <div className="text-sm space-y-2">
                    {(() => {
                      const totalAmount = parseFloat(editingInvoice.totalAmount);
                      const vatRate = parseFloat(editingInvoice.vatRate || '21');
                      const amountWithoutVat = vatRate === -1 ? totalAmount : totalAmount / (1 + vatRate / 100);
                      const vatAmount = totalAmount - amountWithoutVat;
                      
                      return (
                        <>
                          <div className="flex justify-between">
                            <span>الإجمالي:</span>
                            <span className="font-medium">{formatCurrency(totalAmount)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>بدون ضريبة:</span>
                            <span className="font-medium">{formatCurrency(amountWithoutVat)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>القيمة المضافة:</span>
                            <span className="font-medium">{formatCurrency(vatAmount)}</span>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* التفاصيل الإضافية */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="description">وصف الخدمة *</Label>
                  <Textarea
                    id="description"
                    name="description"
                    defaultValue={editingInvoice.invoiceData?.description || ''}
                    placeholder="وصف الخدمة المقدمة"
                    rows={3}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">ملاحظات إضافية</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    defaultValue={editingInvoice.invoiceData?.notes || ''}
                    placeholder="أي ملاحظات إضافية"
                    rows={2}
                  />
                </div>
              </div>

              {/* الأزرار */}
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowEditDialog(false)}
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={editInvoiceMutation.isPending || parseFloat(editingInvoice.paidAmount || '0') > 0}
                  className="flex items-center gap-2"
                >
                  {editInvoiceMutation.isPending && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  )}
                  <RefreshCw className="h-4 w-4" />
                  {parseFloat(editingInvoice.paidAmount || '0') > 0 ? 'لا يمكن التعديل' : 'حفظ التعديلات'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}