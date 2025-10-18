'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  CreditCard, 
  Calendar, 
  Users,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  BarChart3,
  LineChart,
  Target,
  Clock,
  ShieldCheck
} from 'lucide-react';
import Link from 'next/link';

interface FinanceDashboardData {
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
  monthly_trends: Array<{
    month: string;
    revenue: number;
    outstanding: number;
    collection_rate: number;
  }>;
  aging_analysis: {
    current: number;
    days_31_60: number;
    days_61_90: number;
    over_90_days: number;
  };
  risk_analysis: {
    low_risk_companies: number;
    medium_risk_companies: number;
    high_risk_companies: number;
    total_at_risk_amount: number;
  };
  quick_stats: {
    invoices_this_month: number;
    payments_received: number;
    new_companies: number;
    pending_approvals: number;
  };
}

export default function FinanceDashboardPage() {
  const [dashboardData, setDashboardData] = useState<FinanceDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/finance/analytics?include_trends=true&include_forecast=true');
      const data = await response.json();

      if (data.success) {
        // Add mock quick stats
        const enhancedData = {
          ...data,
          quick_stats: {
            invoices_this_month: 45,
            payments_received: 32,
            new_companies: 3,
            pending_approvals: 8,
          },
        };
        setDashboardData(enhancedData);
        setLoading(false);
      } else {
        setError(data.error);
        setLoading(false);
      }
    } catch (err) {
      setError('خطأ في جلب بيانات لوحة المالية');
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number, currency = 'SAR') => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const getChangeIndicator = (current: number, previous: number) => {
    const change = ((current - previous) / previous) * 100;
    const isPositive = change > 0;
    
    return (
      <div className={`flex items-center gap-1 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {isPositive ? (
          <ArrowUpRight className="h-4 w-4" />
        ) : (
          <ArrowDownRight className="h-4 w-4" />
        )}
        <span className="text-sm font-medium">
          {Math.abs(change).toFixed(1)}%
        </span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">جاري تحميل لوحة المالية...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-700">{error}</AlertDescription>
      </Alert>
    );
  }

  if (!dashboardData) return null;

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">لوحة المالية</h1>
          <p className="text-muted-foreground">
            نظرة عامة شاملة على الوضع المالي والتحليلات
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/finance/digital-invoice">
              المالية الرقمية
            </Link>
          </Button>
          <Button asChild>
            <Link href="/finance/reports">
              التقارير المالية
            </Link>
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الإيرادات</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(dashboardData.overview.total_revenue)}
            </div>
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-muted-foreground">
                {dashboardData.overview.period}
              </p>
              {getChangeIndicator(dashboardData.overview.total_revenue, 1420000)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المبالغ المستحقة</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(dashboardData.overview.total_outstanding)}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Progress 
                value={dashboardData.overview.collection_efficiency} 
                className="flex-1"
              />
              <span className="text-xs">
                {dashboardData.overview.collection_efficiency}%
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
              {formatCurrency(dashboardData.overview.total_overdue)}
            </div>
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-muted-foreground">
                {dashboardData.overview.average_collection_period} يوم متوسط
              </p>
              {getChangeIndicator(75000, 85000)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الشركات النشطة</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboardData.overview.active_companies}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              من أصل {dashboardData.overview.total_companies} شركة
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions and Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>إجراءات سريعة</CardTitle>
            <CardDescription>المهام والروابط المهمة</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="/finance/digital-invoice">
                <BarChart3 className="h-4 w-4 mr-2" />
                إدارة المالية الرقمية
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="/invoices/digital/create">
                <PieChart className="h-4 w-4 mr-2" />
                إنشاء فاتورة رقمية
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="/invoices/registers">
                <LineChart className="h-4 w-4 mr-2" />
                سجلات الفواتير
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="/finance/reports">
                <Target className="h-4 w-4 mr-2" />
                التقارير المالية
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Monthly Activity */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>النشاط الشهري</CardTitle>
            <CardDescription>إحصائيات سريعة للشهر الحالي</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {dashboardData.quick_stats.invoices_this_month}
                </div>
                <p className="text-sm text-blue-700">فاتورة هذا الشهر</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {dashboardData.quick_stats.payments_received}
                </div>
                <p className="text-sm text-green-700">دفعة مستلمة</p>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {dashboardData.quick_stats.new_companies}
                </div>
                <p className="text-sm text-purple-700">شركة جديدة</p>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {dashboardData.quick_stats.pending_approvals}
                </div>
                <p className="text-sm text-orange-700">في انتظار الموافقة</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analysis Tabs */}
      <Tabs defaultValue="aging" className="space-y-4">
        <TabsList>
          <TabsTrigger value="aging">تحليل الأعمار</TabsTrigger>
          <TabsTrigger value="trends">الاتجاهات</TabsTrigger>
          <TabsTrigger value="risk">تحليل المخاطر</TabsTrigger>
        </TabsList>

        <TabsContent value="aging" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>تحليل أعمار الديون</CardTitle>
              <CardDescription>توزيع المبالغ المستحقة حسب العمر</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-700">0-30 يوم</span>
                  </div>
                  <div className="text-2xl font-bold text-green-800">
                    {formatCurrency(dashboardData.aging_analysis.current)}
                  </div>
                  <div className="mt-2">
                    <Progress value={70} className="h-2" />
                    <p className="text-xs text-green-600 mt-1">70% من الإجمالي</p>
                  </div>
                </div>
                
                <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm font-medium text-yellow-700">31-60 يوم</span>
                  </div>
                  <div className="text-2xl font-bold text-yellow-800">
                    {formatCurrency(dashboardData.aging_analysis.days_31_60)}
                  </div>
                  <div className="mt-2">
                    <Progress value={18} className="h-2" />
                    <p className="text-xs text-yellow-600 mt-1">18% من الإجمالي</p>
                  </div>
                </div>
                
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-4 w-4 text-orange-600" />
                    <span className="text-sm font-medium text-orange-700">61-90 يوم</span>
                  </div>
                  <div className="text-2xl font-bold text-orange-800">
                    {formatCurrency(dashboardData.aging_analysis.days_61_90)}
                  </div>
                  <div className="mt-2">
                    <Progress value={8} className="h-2" />
                    <p className="text-xs text-orange-600 mt-1">8% من الإجمالي</p>
                  </div>
                </div>
                
                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-4 w-4 text-red-600" />
                    <span className="text-sm font-medium text-red-700">+90 يوم</span>
                  </div>
                  <div className="text-2xl font-bold text-red-800">
                    {formatCurrency(dashboardData.aging_analysis.over_90_days)}
                  </div>
                  <div className="mt-2">
                    <Progress value={4} className="h-2" />
                    <p className="text-xs text-red-600 mt-1">4% من الإجمالي</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>الاتجاهات الشهرية</CardTitle>
              <CardDescription>تطور الإيرادات ومعدلات التحصيل</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.monthly_trends.slice(-6).map((trend, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">{trend.month}</p>
                      <p className="text-sm text-muted-foreground">
                        إيرادات: {formatCurrency(trend.revenue)}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <span className="font-medium">{trend.collection_rate}%</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        معدل التحصيل
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risk" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>تحليل المخاطر المالية</CardTitle>
              <CardDescription>تقييم مخاطر الائتمان والتحصيل</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-700">مخاطر منخفضة</span>
                  </div>
                  <div className="text-3xl font-bold text-green-800">
                    {dashboardData.risk_analysis.low_risk_companies}
                  </div>
                  <p className="text-xs text-green-600 mt-1">شركة</p>
                </div>
                
                <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm font-medium text-yellow-700">مخاطر متوسطة</span>
                  </div>
                  <div className="text-3xl font-bold text-yellow-800">
                    {dashboardData.risk_analysis.medium_risk_companies}
                  </div>
                  <p className="text-xs text-yellow-600 mt-1">شركة</p>
                </div>
                
                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <span className="text-sm font-medium text-red-700">مخاطر عالية</span>
                  </div>
                  <div className="text-3xl font-bold text-red-800">
                    {dashboardData.risk_analysis.high_risk_companies}
                  </div>
                  <p className="text-xs text-red-600 mt-1">شركة</p>
                </div>
              </div>

              <Alert className="border-red-200 bg-red-50">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-700">
                  إجمالي المبالغ المعرضة للمخاطر: {formatCurrency(dashboardData.risk_analysis.total_at_risk_amount)}
                  <br />
                  يُنصح بمراجعة حالات المخاطر العالية واتخاذ إجراءات وقائية.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}