'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  DollarSign, 
  Users, 
  Calendar,
  Search,
  Filter,
  Download,
  Eye,
  BarChart3,
  PieChart
} from 'lucide-react';

interface CompanyBalance {
  id: string;
  company_name: string;
  total_invoices: number;
  total_amount: number;
  paid_amount: number;
  pending_amount: number;
  overdue_amount: number;
  last_payment_date?: string;
  payment_status: 'current' | 'overdue' | 'critical';
  credit_limit?: number;
  currency: string;
}

interface FinanceAnalytics {
  overview: {
    total_revenue: number;
    total_outstanding: number;
    total_overdue: number;
    collection_efficiency: number;
    average_collection_period: number;
    total_companies: number;
    active_companies: number;
    period: string;
  };
  aging_analysis: {
    current: number;
    days_31_60: number;
    days_61_90: number;
    over_90_days: number;
  };
  top_debtors: Array<{
    company_name: string;
    outstanding_amount: number;
    overdue_amount: number;
    payment_status: string;
  }>;
  payment_methods: {
    bank_transfer: number;
    cash: number;
    check: number;
    card: number;
  };
  risk_analysis: {
    low_risk_companies: number;
    medium_risk_companies: number;
    high_risk_companies: number;
    total_at_risk_amount: number;
  };
}

export default function DigitalInvoiceFinancePage() {
  const [companyBalances, setCompanyBalances] = useState<CompanyBalance[]>([]);
  const [analytics, setAnalytics] = useState<FinanceAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCompanyBalances();
    fetchAnalytics();
  }, [currentPage, searchTerm, statusFilter]);

  const fetchCompanyBalances = async () => {
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter && { status: statusFilter }),
      });

      const response = await fetch(`/api/finance/company-balances?${params}`);
      const data = await response.json();

      if (data.success) {
        setCompanyBalances(data.balances);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('خطأ في جلب أرصدة الشركات');
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/finance/analytics?include_trends=true&include_forecast=true');
      const data = await response.json();

      if (data.success) {
        setAnalytics(data);
        setLoading(false);
      } else {
        setError(data.error);
        setLoading(false);
      }
    } catch (err) {
      setError('خطأ في جلب التحليلات المالية');
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusStyles = {
      current: 'bg-green-500',
      overdue: 'bg-yellow-500',
      critical: 'bg-red-500',
    };
    
    const statusText = {
      current: 'جاري',
      overdue: 'متأخر',
      critical: 'حرج',
    };

    return (
      <Badge className={statusStyles[status as keyof typeof statusStyles]}>
        {statusText[status as keyof typeof statusText]}
      </Badge>
    );
  };

  const formatCurrency = (amount: number, currency = 'SAR') => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const calculateCollectionRate = (paid: number, total: number) => {
    return total > 0 ? Math.round((paid / total) * 100) : 0;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">جاري تحميل البيانات المالية...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">إدارة المالية الرقمية</h1>
          <p className="text-muted-foreground">
            مراقبة الأرصدة والتحليلات المالية للشركات
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            تصدير التقرير
          </Button>
          <Button className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            تقرير مخصص
          </Button>
        </div>
      </div>

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">{error}</AlertDescription>
        </Alert>
      )}

      {/* Financial Overview Cards */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي الإيرادات</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(analytics.overview.total_revenue)}
              </div>
              <p className="text-xs text-muted-foreground">
                {analytics.overview.period}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">المبالغ المستحقة</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(analytics.overview.total_outstanding)}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Progress 
                  value={analytics.overview.collection_efficiency} 
                  className="flex-1"
                />
                <span className="text-sm text-muted-foreground">
                  {analytics.overview.collection_efficiency}%
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">المتأخرات</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(analytics.overview.total_overdue)}
              </div>
              <p className="text-xs text-muted-foreground">
                متوسط فترة التحصيل: {analytics.overview.average_collection_period} يوم
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">الشركات النشطة</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics.overview.active_companies}
              </div>
              <p className="text-xs text-muted-foreground">
                من أصل {analytics.overview.total_companies} شركة
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content Tabs */}
      <Tabs defaultValue="balances" className="space-y-4">
        <TabsList>
          <TabsTrigger value="balances">أرصدة الشركات</TabsTrigger>
          <TabsTrigger value="analytics">التحليلات المالية</TabsTrigger>
          <TabsTrigger value="aging">تحليل الأعمار</TabsTrigger>
          <TabsTrigger value="risk">تقييم المخاطر</TabsTrigger>
        </TabsList>

        <TabsContent value="balances" className="space-y-4">
          {/* Search and Filter Controls */}
          <Card>
            <CardHeader>
              <CardTitle>أرصدة الشركات</CardTitle>
              <CardDescription>عرض وإدارة أرصدة جميع الشركات</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 mb-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="البحث عن شركة..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="فلترة حسب الحالة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">جميع الحالات</SelectItem>
                    <SelectItem value="current">جاري</SelectItem>
                    <SelectItem value="overdue">متأخر</SelectItem>
                    <SelectItem value="critical">حرج</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Company Balances Table */}
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>اسم الشركة</TableHead>
                      <TableHead>إجمالي المبلغ</TableHead>
                      <TableHead>المدفوع</TableHead>
                      <TableHead>المعلق</TableHead>
                      <TableHead>المتأخر</TableHead>
                      <TableHead>معدل التحصيل</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead>الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {companyBalances.map((balance) => (
                      <TableRow key={balance.id}>
                        <TableCell className="font-medium">
                          {balance.company_name}
                        </TableCell>
                        <TableCell>
                          {formatCurrency(balance.total_amount, balance.currency)}
                        </TableCell>
                        <TableCell className="text-green-600">
                          {formatCurrency(balance.paid_amount, balance.currency)}
                        </TableCell>
                        <TableCell className="text-blue-600">
                          {formatCurrency(balance.pending_amount, balance.currency)}
                        </TableCell>
                        <TableCell className="text-red-600">
                          {formatCurrency(balance.overdue_amount, balance.currency)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress 
                              value={calculateCollectionRate(balance.paid_amount, balance.total_amount)}
                              className="w-16"
                            />
                            <span className="text-sm">
                              {calculateCollectionRate(balance.paid_amount, balance.total_amount)}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(balance.payment_status)}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          {analytics && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Top Debtors */}
              <Card>
                <CardHeader>
                  <CardTitle>أكبر المدينين</CardTitle>
                  <CardDescription>الشركات ذات أعلى مبالغ مستحقة</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.top_debtors.map((debtor, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div>
                          <p className="font-medium">{debtor.company_name}</p>
                          <p className="text-sm text-muted-foreground">
                            مستحق: {formatCurrency(debtor.outstanding_amount)}
                          </p>
                        </div>
                        <div className="text-left">
                          <p className="text-red-600 font-medium">
                            {formatCurrency(debtor.overdue_amount)}
                          </p>
                          {getStatusBadge(debtor.payment_status)}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Payment Methods Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>طرق الدفع</CardTitle>
                  <CardDescription>توزيع طرق الدفع المستخدمة</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(analytics.payment_methods).map(([method, percentage]) => {
                      const methodNames = {
                        bank_transfer: 'تحويل بنكي',
                        cash: 'نقدي',
                        check: 'شيك',
                        card: 'بطاقة',
                      };
                      
                      return (
                        <div key={method} className="flex items-center justify-between">
                          <span>{methodNames[method as keyof typeof methodNames]}</span>
                          <div className="flex items-center gap-2 flex-1 max-w-[200px]">
                            <Progress value={percentage} className="flex-1" />
                            <span className="text-sm w-12 text-left">{percentage}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="aging" className="space-y-4">
          {analytics && (
            <Card>
              <CardHeader>
                <CardTitle>تحليل أعمار الديون</CardTitle>
                <CardDescription>توزيع المبالغ المستحقة حسب العمر</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="text-center">
                      <p className="text-sm text-green-700 font-medium">0-30 يوم</p>
                      <p className="text-2xl font-bold text-green-800">
                        {formatCurrency(analytics.aging_analysis.current)}
                      </p>
                      <p className="text-xs text-green-600">جاري</p>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <div className="text-center">
                      <p className="text-sm text-yellow-700 font-medium">31-60 يوم</p>
                      <p className="text-2xl font-bold text-yellow-800">
                        {formatCurrency(analytics.aging_analysis.days_31_60)}
                      </p>
                      <p className="text-xs text-yellow-600">متأخر قليلاً</p>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <div className="text-center">
                      <p className="text-sm text-orange-700 font-medium">61-90 يوم</p>
                      <p className="text-2xl font-bold text-orange-800">
                        {formatCurrency(analytics.aging_analysis.days_61_90)}
                      </p>
                      <p className="text-xs text-orange-600">متأخر</p>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                    <div className="text-center">
                      <p className="text-sm text-red-700 font-medium">+90 يوم</p>
                      <p className="text-2xl font-bold text-red-800">
                        {formatCurrency(analytics.aging_analysis.over_90_days)}
                      </p>
                      <p className="text-xs text-red-600">حرج</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="risk" className="space-y-4">
          {analytics && (
            <Card>
              <CardHeader>
                <CardTitle>تقييم المخاطر المالية</CardTitle>
                <CardDescription>تحليل مخاطر الائتمان والتحصيل</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="text-center">
                      <p className="text-sm text-green-700 font-medium">مخاطر منخفضة</p>
                      <p className="text-3xl font-bold text-green-800">
                        {analytics.risk_analysis.low_risk_companies}
                      </p>
                      <p className="text-xs text-green-600">شركة</p>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <div className="text-center">
                      <p className="text-sm text-yellow-700 font-medium">مخاطر متوسطة</p>
                      <p className="text-3xl font-bold text-yellow-800">
                        {analytics.risk_analysis.medium_risk_companies}
                      </p>
                      <p className="text-xs text-yellow-600">شركة</p>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                    <div className="text-center">
                      <p className="text-sm text-red-700 font-medium">مخاطر عالية</p>
                      <p className="text-3xl font-bold text-red-800">
                        {analytics.risk_analysis.high_risk_companies}
                      </p>
                      <p className="text-xs text-red-600">شركة</p>
                    </div>
                  </div>
                </div>

                <Alert className="border-red-200 bg-red-50">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-700">
                    إجمالي المبالغ المعرضة للمخاطر: {formatCurrency(analytics.risk_analysis.total_at_risk_amount)}
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}