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
import { Progress } from '@/components/ui/progress';
import { 
  Download,
  FileText,
  Filter,
  Search,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Euro,
  Building2,
  PieChart,
  BarChart3,
  Calculator,
  Wallet
} from 'lucide-react';

interface CompanyProfit {
  company_id: string;
  company_name: string;
  period_start: string;
  period_end: string;
  total_revenue: number;
  total_expenses: number;
  net_profit: number;
  profit_margin: number;
  currency: string;
  vat_collected: number;
  commissions_paid: number;
  profit_shares_distributed: number;
}

interface ProfitDetail {
  id: string;
  date: string;
  type: 'revenue' | 'expense' | 'vat' | 'commission' | 'profit_share';
  amount: number;
  description: string;
  invoice_number?: string;
  category: string;
  vat_rate?: number;
}

export default function CompanyProfitPage() {
  const [companies, setCompanies] = useState<{ id: string; name: string }[]>([]);
  const [selectedCompany, setSelectedCompany] = useState('');
  const [profitData, setProfitData] = useState<CompanyProfit | null>(null);
  const [profitDetails, setProfitDetails] = useState<ProfitDetail[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    start_date: '',
    end_date: '',
    category_filter: '',
    type_filter: ''
  });

  const mockCompanies = [
    { id: '1', name: 'شركتنا للاستشارات التقنية' },
    { id: '2', name: 'مؤسسة الابتكار الرقمي' },
    { id: '3', name: 'شركة الحلول المتقدمة' }
  ];

  const mockProfitData: CompanyProfit = {
    company_id: '1',
    company_name: 'شركتنا للاستشارات التقنية',
    period_start: '2024-01-01',
    period_end: '2024-03-31',
    total_revenue: 285000,
    total_expenses: 165000,
    net_profit: 120000,
    profit_margin: 42.1,
    currency: 'EUR',
    vat_collected: 45200,
    commissions_paid: 18500,
    profit_shares_distributed: 12800
  };

  const mockProfitDetails: ProfitDetail[] = [
    {
      id: '1',
      date: '2024-01-15',
      type: 'revenue',
      amount: 25000,
      description: 'خدمات استشارية - مشروع A',
      invoice_number: 'INV-2024-001',
      category: 'استشارات تقنية',
      vat_rate: 21
    },
    {
      id: '2',
      date: '2024-01-15',
      type: 'vat',
      amount: 5250,
      description: 'ضريبة القيمة المضافة 21%',
      invoice_number: 'INV-2024-001',
      category: 'ضرائب',
      vat_rate: 21
    },
    {
      id: '3',
      date: '2024-01-20',
      type: 'commission',
      amount: -3750,
      description: 'عمولة وسيط - 15%',
      invoice_number: 'INV-2024-001',
      category: 'عمولات',
    },
    {
      id: '4',
      date: '2024-02-01',
      type: 'expense',
      amount: -8500,
      description: 'مصاريف تشغيلية - مكتب',
      category: 'مصاريف إدارية'
    },
    {
      id: '5',
      date: '2024-02-10',
      type: 'revenue',
      amount: 32000,
      description: 'تطوير نظام إدارة - مشروع B',
      invoice_number: 'INV-2024-012',
      category: 'تطوير البرمجيات',
      vat_rate: 21
    },
    {
      id: '6',
      date: '2024-02-10',
      type: 'vat',
      amount: 6720,
      description: 'ضريبة القيمة المضافة 21%',
      invoice_number: 'INV-2024-012',
      category: 'ضرائب',
      vat_rate: 21
    },
    {
      id: '7',
      date: '2024-02-15',
      type: 'profit_share',
      amount: -4800,
      description: 'حصة أرباح الشريك - 15%',
      category: 'توزيع أرباح'
    },
    {
      id: '8',
      date: '2024-03-05',
      type: 'revenue',
      amount: 18000,
      description: 'خدمات دعم تقني - عقد سنوي',
      invoice_number: 'INV-2024-025',
      category: 'دعم تقني',
      vat_rate: 9
    },
    {
      id: '9',
      date: '2024-03-05',
      type: 'vat',
      amount: 1620,
      description: 'ضريبة القيمة المضافة 9%',
      invoice_number: 'INV-2024-025',
      category: 'ضرائب',
      vat_rate: 9
    },
    {
      id: '10',
      date: '2024-03-20',
      type: 'expense',
      amount: -12000,
      description: 'رواتب الموظفين',
      category: 'رواتب'
    }
  ];

  useEffect(() => {
    setCompanies(mockCompanies);
  }, []);

  useEffect(() => {
    if (selectedCompany) {
      loadCompanyProfitData();
    }
  }, [selectedCompany, filters]);

  const loadCompanyProfitData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setProfitData(mockProfitData);
      
      let filteredDetails = mockProfitDetails;
      
      // تطبيق الفلاتر
      if (filters.type_filter) {
        filteredDetails = filteredDetails.filter(detail => detail.type === filters.type_filter);
      }
      
      if (filters.category_filter) {
        filteredDetails = filteredDetails.filter(detail => 
          detail.category.includes(filters.category_filter)
        );
      }
      
      setProfitDetails(filteredDetails);
      setError('');
    } catch (err) {
      setError('خطأ في تحميل بيانات الأرباح');
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = async () => {
    try {
      const response = await fetch('/api/reports/company-profits/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          format: 'excel',
          company_id: selectedCompany,
          profit_data: profitData,
          profit_details: profitDetails,
          filters
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Company_Profits_${profitData?.company_name}_${new Date().toISOString().split('T')[0]}.xlsx`;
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
      const response = await fetch('/api/reports/company-profits/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          format: 'pdf',
          company_id: selectedCompany,
          profit_data: profitData,
          profit_details: profitDetails,
          filters
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Company_Profits_${profitData?.company_name}_${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      setError('خطأ في تصدير التقرير إلى PDF');
    }
  };

  const getTransactionTypeBadge = (type: string, amount: number) => {
    const typeConfig = {
      revenue: { class: 'bg-green-500 text-white', text: 'إيراد', icon: TrendingUp },
      expense: { class: 'bg-red-500 text-white', text: 'مصروف', icon: TrendingDown },
      vat: { class: 'bg-blue-500 text-white', text: 'ضريبة', icon: Calculator },
      commission: { class: 'bg-orange-500 text-white', text: 'عمولة', icon: Wallet },
      profit_share: { class: 'bg-purple-500 text-white', text: 'حصة أرباح', icon: PieChart },
    };

    const config = typeConfig[type as keyof typeof typeConfig];
    const Icon = config.icon;

    return (
      <Badge className={`${config.class} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {config.text}
      </Badge>
    );
  };

  const formatCurrency = (amount: number, currency: string = 'EUR') => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: currency,
    }).format(Math.abs(amount));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const revenueDetails = profitDetails.filter(d => d.type === 'revenue');
  const expenseDetails = profitDetails.filter(d => d.type === 'expense' || d.type === 'commission' || d.type === 'profit_share');
  const vatDetails = profitDetails.filter(d => d.type === 'vat');

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">كشف الأرباح الخاصة بشركة</h1>
          <p className="text-muted-foreground">
            تقرير مفصل عن الأرباح الصافية والإيرادات والمصروفات لفترة محددة
          </p>
        </div>
        {profitData && (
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
        )}
      </div>

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">{error}</AlertDescription>
        </Alert>
      )}

      {/* Company Selection & Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            اختيار الشركة والفترة
          </CardTitle>
          <CardDescription>حدد الشركة والفترة الزمنية لعرض تقرير الأرباح</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="space-y-2">
              <Label htmlFor="company-select">اختيار الشركة</Label>
              <Select value={selectedCompany} onValueChange={setSelectedCompany}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر شركة من شركاتنا" />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        {company.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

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
          </div>

          {selectedCompany && (
            <div className="border-t pt-4">
              <h4 className="font-medium mb-4">فلترة تفاصيل الأرباح</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type-filter">نوع العملية</Label>
                  <Select 
                    value={filters.type_filter} 
                    onValueChange={(value) => setFilters(prev => ({ ...prev, type_filter: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="جميع الأنواع" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">جميع الأنواع</SelectItem>
                      <SelectItem value="revenue">إيرادات</SelectItem>
                      <SelectItem value="expense">مصروفات</SelectItem>
                      <SelectItem value="vat">ضرائب</SelectItem>
                      <SelectItem value="commission">عمولات</SelectItem>
                      <SelectItem value="profit_share">حصص أرباح</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category-filter">فئة النشاط</Label>
                  <Input
                    id="category-filter"
                    placeholder="ابحث في الفئات..."
                    value={filters.category_filter}
                    onChange={(e) => setFilters(prev => ({ ...prev, category_filter: e.target.value }))}
                  />
                </div>
              </div>

              <div className="mt-4">
                <Button onClick={loadCompanyProfitData} variant="outline">
                  <Search className="h-4 w-4 mr-2" />
                  عرض التقرير
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Profit Summary */}
      {profitData && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                ملخص الأرباح - {profitData.company_name}
              </CardTitle>
              <CardDescription>
                من {formatDate(profitData.period_start)} إلى {formatDate(profitData.period_end)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="bg-green-50 border-green-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-green-700">إجمالي الإيرادات</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-800">
                      {formatCurrency(profitData.total_revenue, profitData.currency)}
                    </div>
                    <div className="flex items-center mt-2">
                      <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                      <span className="text-xs text-green-600">الدخل الإجمالي</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-red-50 border-red-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-red-700">إجمالي المصروفات</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-red-800">
                      {formatCurrency(profitData.total_expenses, profitData.currency)}
                    </div>
                    <div className="flex items-center mt-2">
                      <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                      <span className="text-xs text-red-600">النفقات الإجمالية</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-blue-50 border-blue-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-blue-700">صافي الربح</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-800">
                      {formatCurrency(profitData.net_profit, profitData.currency)}
                    </div>
                    <div className="flex items-center mt-2">
                      <Calculator className="h-4 w-4 text-blue-600 mr-1" />
                      <span className="text-xs text-blue-600">الربح الصافي</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-purple-50 border-purple-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-purple-700">هامش الربح</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-purple-800">
                      {profitData.profit_margin.toFixed(1)}%
                    </div>
                    <div className="mt-2">
                      <Progress 
                        value={profitData.profit_margin} 
                        className="h-2"
                      />
                    </div>
                    <div className="flex items-center mt-1">
                      <PieChart className="h-4 w-4 text-purple-600 mr-1" />
                      <span className="text-xs text-purple-600">نسبة الربحية</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-2">ضرائب القيمة المضافة</h4>
                  <div className="text-lg font-bold text-gray-800">
                    {formatCurrency(profitData.vat_collected, profitData.currency)}
                  </div>
                  <span className="text-xs text-gray-600">إجمالي الضرائب المحصلة</span>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-2">العمولات المدفوعة</h4>
                  <div className="text-lg font-bold text-gray-800">
                    {formatCurrency(profitData.commissions_paid, profitData.currency)}
                  </div>
                  <span className="text-xs text-gray-600">عمولات الوسطاء</span>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-2">حصص الأرباح الموزعة</h4>
                  <div className="text-lg font-bold text-gray-800">
                    {formatCurrency(profitData.profit_shares_distributed, profitData.currency)}
                  </div>
                  <span className="text-xs text-gray-600">توزيعات الشركاء</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Transactions */}
          <Card>
            <CardHeader>
              <CardTitle>تفاصيل المعاملات المالية</CardTitle>
              <CardDescription>سجل مفصل لجميع الإيرادات والمصروفات خلال الفترة المحددة</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center items-center h-32">
                  <RefreshCw className="h-6 w-6 animate-spin" />
                  <span className="mr-2">جاري تحميل التفاصيل...</span>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>التاريخ</TableHead>
                        <TableHead>نوع العملية</TableHead>
                        <TableHead>المبلغ</TableHead>
                        <TableHead>الوصف</TableHead>
                        <TableHead>الفئة</TableHead>
                        <TableHead>رقم الفاتورة</TableHead>
                        <TableHead>ضريبة القيمة المضافة</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {profitDetails.map((detail) => (
                        <TableRow key={detail.id}>
                          <TableCell>{formatDate(detail.date)}</TableCell>
                          <TableCell>
                            {getTransactionTypeBadge(detail.type, detail.amount)}
                          </TableCell>
                          <TableCell className={`font-medium ${
                            detail.amount > 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {detail.amount > 0 ? '+' : ''}
                            {formatCurrency(detail.amount, 'EUR')}
                          </TableCell>
                          <TableCell>{detail.description}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{detail.category}</Badge>
                          </TableCell>
                          <TableCell>
                            {detail.invoice_number && (
                              <Badge variant="outline" className="text-blue-600">
                                {detail.invoice_number}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            {detail.vat_rate && (
                              <Badge variant="outline" className="text-purple-600">
                                {detail.vat_rate}%
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}