'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Users, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  FileText,
  Calendar,
  Download,
  Plus,
  Minus
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface IntermediaryAccountsData {
  intermediaries: Array<{
    id: string;
    name: string;
    type: string;
    currentBalance: string;
    email?: string;
    phone?: string;
  }>;
  selectedIntermediary: {
    id: string;
    name: string;
    type: string;
    currentBalance: string;
    email?: string;
    phone?: string;
  };
  summary: {
    totalCredits: number;
    totalDebits: number;
    netBalance: number;
    owesUs: number;
    weOwe: number;
    totalOwedToUs: number;
    totalWeOwe: number;
  };
  movements: Array<{
    id: string;
    movementType: 'credit' | 'debit';
    amount: string;
    description: string;
    createdAt: string;
    relatedType: string;
    relatedId?: string;
  }>;
  invoiceHistory: Array<{
    invoiceId: string;
    invoiceNumber: string;
    totalAmount: string;
    paidAmount: string;
    paymentStatus: string;
    ourPercentage: string;
    theirPercentage: string;
    vatRate: string;
    createdAt: string;
    lastPaymentAmount?: string;
    lastPaymentType?: string;
    lastPaymentDate?: string;
  }>;
  allIntermediariesSummary: Array<{
    id: string;
    name: string;
    type: string;
    totalCredits: number;
    totalDebits: number;
    netBalance: number;
    owesUs: number;
    weOwe: number;
  }>;
}

export default function IntermediaryAccountsPage() {
  const [data, setData] = useState<IntermediaryAccountsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedIntermediaryId, setSelectedIntermediaryId] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  
  // Manual movement form
  const [showMovementDialog, setShowMovementDialog] = useState(false);
  const [movementForm, setMovementForm] = useState({
    movementType: 'credit' as 'credit' | 'debit',
    amount: '',
    description: '',
  });
  const [savingMovement, setSavingMovement] = useState(false);
  
  const { toast } = useToast();

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      if (selectedIntermediaryId) params.append('intermediaryId', selectedIntermediaryId);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const response = await fetch(`/api/finance/intermediary-accounts?${params}`);
      const result = await response.json();

      if (result.success) {
        setData(result.data);
        if (!selectedIntermediaryId && result.data.selectedIntermediary) {
          setSelectedIntermediaryId(result.data.selectedIntermediary.id);
        }
      } else {
        toast({
          title: 'خطأ',
          description: result.message || 'حدث خطأ في جلب البيانات',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error fetching intermediary accounts data:', error);
      toast({
        title: 'خطأ',
        description: 'حدث خطأ في الاتصال بالخادم',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const addManualMovement = async () => {
    if (!selectedIntermediaryId || !movementForm.amount || !movementForm.description) {
      toast({
        title: 'خطأ',
        description: 'جميع البيانات مطلوبة',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSavingMovement(true);
      const response = await fetch('/api/finance/intermediary-accounts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          intermediaryId: selectedIntermediaryId,
          movementType: movementForm.movementType,
          amount: parseFloat(movementForm.amount),
          description: movementForm.description,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast({
          title: 'نجح',
          description: 'تم إضافة الحركة بنجاح',
        });
        setShowMovementDialog(false);
        setMovementForm({
          movementType: 'credit',
          amount: '',
          description: '',
        });
        fetchData(); // Refresh data
      } else {
        toast({
          title: 'خطأ',
          description: result.message || 'حدث خطأ في إضافة الحركة',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error adding manual movement:', error);
      toast({
        title: 'خطأ',
        description: 'حدث خطأ في الاتصال بالخادم',
        variant: 'destructive',
      });
    } finally {
      setSavingMovement(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedIntermediaryId, startDate, endDate]);

  const formatCurrency = (amount: number | string) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
    }).format(num);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const generateStatement = () => {
    if (!data || !data.selectedIntermediary) return;
    
    const statement = {
      intermediary: data.selectedIntermediary.name,
      period: `${startDate || 'البداية'} - ${endDate || 'الآن'}`,
      summary: data.summary,
      movements: data.movements,
      invoiceHistory: data.invoiceHistory,
      generatedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(statement, null, 2)], {
      type: 'application/json',
    });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `كشف_حساب_${data.selectedIntermediary.name}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: 'تم التصدير',
      description: 'تم تحميل كشف الحساب بنجاح',
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">جاري تحميل البيانات...</div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center text-gray-500">
          لا توجد بيانات متاحة
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Users className="h-8 w-8" />
            حسابات الوسطاء
          </h1>
          <p className="text-gray-600 mt-1">
            إدارة ومتابعة الحسابات المالية مع الوسطاء والممولين
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <Dialog open={showMovementDialog} onOpenChange={setShowMovementDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                إضافة حركة يدوية
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>إضافة حركة يدوية</DialogTitle>
                <DialogDescription>
                  أضف حركة مالية يدوية لحساب الوسيط
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">نوع الحركة</label>
                  <Select 
                    value={movementForm.movementType} 
                    onValueChange={(value: 'credit' | 'debit') => 
                      setMovementForm(prev => ({ ...prev, movementType: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="credit">دين عليه (Credit)</SelectItem>
                      <SelectItem value="debit">مطالبة منه (Debit)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">المبلغ (€)</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={movementForm.amount}
                    onChange={(e) => setMovementForm(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="0.00"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">الوصف</label>
                  <Textarea
                    value={movementForm.description}
                    onChange={(e) => setMovementForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="وصف الحركة المالية..."
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={addManualMovement}
                  disabled={savingMovement}
                  className="flex items-center gap-2"
                >
                  {savingMovement ? 'جاري الحفظ...' : 'حفظ الحركة'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Button 
            onClick={generateStatement}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            تصدير كشف الحساب
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">خيارات التصفية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">اختر الوسيط</label>
              <Select 
                value={selectedIntermediaryId} 
                onValueChange={setSelectedIntermediaryId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر وسيط" />
                </SelectTrigger>
                <SelectContent>
                  {data.intermediaries.map((intermediary) => (
                    <SelectItem key={intermediary.id} value={intermediary.id}>
                      {intermediary.name} ({intermediary.type === 'intermediary' ? 'وسيط' : 'ممول'})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">من تاريخ</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">إلى تاريخ</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Selected Intermediary Info */}
      {data.selectedIntermediary && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              معلومات الوسيط: {data.selectedIntermediary.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600">النوع</p>
                <p className="font-medium">
                  {data.selectedIntermediary.type === 'intermediary' ? 'وسيط' : 'ممول'}
                </p>
              </div>
              {data.selectedIntermediary.email && (
                <div>
                  <p className="text-sm text-gray-600">البريد الإلكتروني</p>
                  <p className="font-medium">{data.selectedIntermediary.email}</p>
                </div>
              )}
              {data.selectedIntermediary.phone && (
                <div>
                  <p className="text-sm text-gray-600">الهاتف</p>
                  <p className="font-medium">{data.selectedIntermediary.phone}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">إجمالي ما ندين له</p>
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(data.summary.totalCredits)}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">إجمالي ما نطالبه</p>
                <p className="text-2xl font-bold text-orange-600">
                  {formatCurrency(data.summary.totalDebits)}
                </p>
              </div>
              <TrendingDown className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">الرصيد الصافي</p>
                <p className={`text-2xl font-bold ${data.summary.netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(data.summary.netBalance)}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  {data.summary.netBalance >= 0 ? 'يدين لنا' : 'ندين له'}
                </p>
                <p className={`text-2xl font-bold ${data.summary.netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(data.summary.netBalance >= 0 ? data.summary.owesUs : data.summary.weOwe)}
                </p>
              </div>
              {data.summary.netBalance >= 0 ? (
                <Plus className="h-8 w-8 text-green-600" />
              ) : (
                <Minus className="h-8 w-8 text-red-600" />
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* All Intermediaries Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            ملخص جميع الوسطاء
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.allIntermediariesSummary.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                لا يوجد وسطاء
              </div>
            ) : (
              data.allIntermediariesSummary.map((intermediary) => (
                <div key={intermediary.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium">{intermediary.name}</p>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                      <Badge variant={intermediary.type === 'intermediary' ? 'default' : 'secondary'}>
                        {intermediary.type === 'intermediary' ? 'وسيط' : 'ممول'}
                      </Badge>
                      <span>ديون له: {formatCurrency(intermediary.totalCredits)}</span>
                      <span>مطالبات: {formatCurrency(intermediary.totalDebits)}</span>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className={`text-lg font-bold ${
                      intermediary.netBalance >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatCurrency(intermediary.netBalance)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {intermediary.netBalance >= 0 ? 'يدين لنا' : 'ندين له'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Movements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            الحركات المالية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.movements.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                لا توجد حركات مالية
              </div>
            ) : (
              data.movements.map((movement) => (
                <div key={movement.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium">{movement.description}</p>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(movement.createdAt)}
                      </span>
                      <Badge variant={movement.relatedType === 'pdf_invoice' ? 'default' : 'secondary'}>
                        {movement.relatedType === 'pdf_invoice' ? 'فاتورة' : 'يدوي'}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className={`text-lg font-bold ${
                      movement.movementType === 'credit' ? 'text-blue-600' : 'text-orange-600'
                    }`}>
                      {movement.movementType === 'credit' ? 'دين عليه:' : 'مطالبة:'}
                    </p>
                    <p className="text-lg font-bold">
                      {formatCurrency(movement.amount)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Invoice History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            تاريخ الفواتير
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.invoiceHistory.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                لا توجد فواتير
              </div>
            ) : (
              data.invoiceHistory.map((invoice) => (
                <div key={invoice.invoiceId} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex-1">
                      <p className="font-medium">فاتورة #{invoice.invoiceNumber}</p>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                        <span>{formatDate(invoice.createdAt)}</span>
                        <Badge 
                          variant={
                            invoice.paymentStatus === 'paid' ? 'default' : 
                            invoice.paymentStatus === 'partial' ? 'secondary' : 'destructive'
                          }
                        >
                          {invoice.paymentStatus === 'paid' ? 'مدفوعة' : 
                           invoice.paymentStatus === 'partial' ? 'جزئية' : 'غير مدفوعة'}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className="font-medium">{formatCurrency(invoice.totalAmount)}</p>
                      <p className="text-sm text-gray-600">
                        مدفوع: {formatCurrency(invoice.paidAmount || '0')}
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">نسبتنا</p>
                      <p className="font-medium">{invoice.ourPercentage}%</p>
                    </div>
                    <div>
                      <p className="text-gray-600">نسبة الوسيط</p>
                      <p className="font-medium">{invoice.theirPercentage}%</p>
                    </div>
                    <div>
                      <p className="text-gray-600">ضريبة القيمة المضافة</p>
                      <p className="font-medium">{invoice.vatRate}%</p>
                    </div>
                    {invoice.lastPaymentType && (
                      <div>
                        <p className="text-gray-600">آخر دفعة</p>
                        <p className="font-medium">
                          {invoice.lastPaymentType === 'bank' ? 'بنكي' : 'نقدي'}
                          {invoice.lastPaymentAmount && ` - ${formatCurrency(invoice.lastPaymentAmount)}`}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}