'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Building2, 
  Users, 
  FileText,
  Calendar,
  Download
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CompanyFundData {
  companies: Array<{
    id: string;
    name: string;
  }>;
  selectedCompany: {
    id: string;
    name: string;
  };
  summary: {
    totalProfits: number;
    totalDebits: number;
    netBalance: number;
    totalIntermediaryDebt: number;
    totalOurDebt: number;
  };
  movements: Array<{
    movementType: 'credit' | 'debit';
    amount: string;
    description: string;
    createdAt: string;
    relatedType: string;
    relatedId?: string;
  }>;
  intermediaryBalances: Array<{
    intermediaryId: string;
    intermediaryName: string;
    totalCredits: number;
    totalDebits: number;
    netBalance: number;
    movements: Array<{
      movementType: 'credit' | 'debit';
      amount: string;
      description: string;
      createdAt: string;
    }>;
  }>;
  recentInvoices: Array<{
    id: string;
    invoiceNumber: string;
    totalAmount: string;
    paidAmount: string;
    paymentStatus: string;
    createdAt: string;
    ourPercentage: string;
    theirPercentage: string;
    vatRate: string;
  }>;
}

export default function CompanyFundPage() {
  const [data, setData] = useState<CompanyFundData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      if (selectedCompanyId) params.append('companyId', selectedCompanyId);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const response = await fetch(`/api/finance/company-fund?${params}`);
      const result = await response.json();

      if (result.success) {
        setData(result.data);
        if (!selectedCompanyId && result.data.selectedCompany) {
          setSelectedCompanyId(result.data.selectedCompany.id);
        }
      } else {
        toast({
          title: 'خطأ',
          description: result.message || 'حدث خطأ في جلب البيانات',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error fetching company fund data:', error);
      toast({
        title: 'خطأ',
        description: 'حدث خطأ في الاتصال بالخادم',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [selectedCompanyId, startDate, endDate, toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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
    if (!data || !data.selectedCompany) return;
    
    const statement = {
      company: data.selectedCompany.name,
      period: `${startDate || 'البداية'} - ${endDate || 'الآن'}`,
      summary: data.summary,
      movements: data.movements,
      intermediaryBalances: data.intermediaryBalances,
      generatedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(statement, null, 2)], {
      type: 'application/json',
    });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `كشف_حساب_${data.selectedCompany.name}_${new Date().toISOString().split('T')[0]}.json`;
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
            <Building2 className="h-8 w-8" />
            صندوق الشركات
          </h1>
          <p className="text-gray-600 mt-1">
            عرض الأرباح والأرصدة والمطالبات المالية لكل شركة
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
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
              <label className="text-sm font-medium mb-2 block">اختر الشركة</label>
              <Select 
                value={selectedCompanyId} 
                onValueChange={setSelectedCompanyId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر شركة" />
                </SelectTrigger>
                <SelectContent>
                  {data.companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">إجمالي الأرباح</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(data.summary.totalProfits)}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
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
              <DollarSign className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">مطالبات من الوسطاء</p>
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(data.summary.totalIntermediaryDebt)}
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">ما ندين للوسطاء</p>
                <p className="text-2xl font-bold text-orange-600">
                  {formatCurrency(data.summary.totalOurDebt)}
                </p>
              </div>
              <TrendingDown className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Movements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            آخر الحركات المالية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.movements.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                لا توجد حركات مالية
              </div>
            ) : (
              data.movements.slice(0, 10).map((movement, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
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
                      movement.movementType === 'credit' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {movement.movementType === 'credit' ? '+' : '-'}
                      {formatCurrency(movement.amount)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Intermediary Balances */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            أرصدة الوسطاء
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.intermediaryBalances.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                لا توجد حركات مع الوسطاء
              </div>
            ) : (
              data.intermediaryBalances.map((intermediary) => (
                <div key={intermediary.intermediaryId} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-lg">{intermediary.intermediaryName}</h3>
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
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">إجمالي الديون له</p>
                      <p className="font-medium text-blue-600">
                        {formatCurrency(intermediary.totalCredits)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">إجمالي المطالبات منه</p>
                      <p className="font-medium text-orange-600">
                        {formatCurrency(intermediary.totalDebits)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Invoices */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            آخر الفواتير
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.recentInvoices.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                لا توجد فواتير
              </div>
            ) : (
              data.recentInvoices.map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between p-4 border rounded-lg">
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
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}