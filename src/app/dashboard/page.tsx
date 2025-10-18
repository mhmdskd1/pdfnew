'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  FileText, 
  Users, 
  Building, 
  CreditCard, 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  Receipt,
  AlertTriangle,
  CheckCircle,
  Clock,
  Plus,
  Eye,
  Download,
  BarChart3,
  PieChart,
  Calendar,
  Target,
  Loader2
} from 'lucide-react';

interface DashboardStats {
  total_invoices: number;
  unpaid_invoices: number;
  partial_paid_invoices: number;
  today_invoices: number;
  total_revenue: number;
  outstanding_amount: number;
  total_clients: number;
  total_companies: number;
  total_brokers: number;
}

interface RecentInvoice {
  id: string;
  invoice_number: string;
  client_name: string;
  amount: number;
  status: 'paid' | 'unpaid' | 'partial' | 'overdue';
  created_at: string;
  due_date: string;
}

export default function HomePage() {
  const [stats, setStats] = useState<DashboardStats>({
    total_invoices: 0,
    unpaid_invoices: 0,
    partial_paid_invoices: 0,
    today_invoices: 0,
    total_revenue: 0,
    outstanding_amount: 0,
    total_clients: 0,
    total_companies: 0,
    total_brokers: 0,
  });

  const [recentInvoices, setRecentInvoices] = useState<RecentInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/dashboard/stats');
      const data = await response.json();

      if (data.success) {
        const statsData = data.data;
        
        // تحديث الإحصائيات
        setStats({
          total_invoices: statsData.totalInvoices || 0,
          unpaid_invoices: statsData.unpaidInvoices || 0,
          partial_paid_invoices: statsData.partialPaidInvoices || 0,
          today_invoices: statsData.todayInvoices || 0,
          total_revenue: statsData.totalRevenue || 0,
          outstanding_amount: (statsData.totalInvoices * 1000 - statsData.totalRevenue) || 0, // تقدير تقريبي
          total_clients: 0, // سيتم جلبها من API منفصل
          total_companies: 0, // سيتم جلبها من API منفصل
          total_brokers: 0, // سيتم جلبها من API منفصل
        });

        // تحديث الفواتير الأخيرة
        if (statsData.recentInvoices) {
          const mappedInvoices = statsData.recentInvoices.map((inv: any) => ({
            id: inv.id,
            invoice_number: inv.invoiceNumber,
            client_name: inv.client?.name || 'غير محدد',
            amount: inv.totalAmount,
            status: inv.paymentStatus,
            created_at: inv.createdAt,
            due_date: inv.dueDate || inv.createdAt,
          }));
          setRecentInvoices(mappedInvoices);
        }

        setError('');
      } else {
        setError(data.message || 'خطأ في جلب بيانات الداشبورد');
      }
    } catch (err) {
      setError('خطأ في جلب بيانات الداشبورد');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR',
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      paid: { label: 'مدفوع', color: 'bg-green-500', icon: CheckCircle },
      unpaid: { label: 'غير مدفوع', color: 'bg-red-500', icon: AlertTriangle },
      partial: { label: 'مدفوع جزئياً', color: 'bg-yellow-500', icon: Clock },
      overdue: { label: 'متأخر', color: 'bg-orange-500', icon: AlertTriangle },
    };

    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const quickActions = [
    {
      title: 'إنشاء فاتورة PDF',
      description: 'إنشاء فاتورة جديدة بصيغة PDF',
      href: '/invoices/pdf/create',
      icon: FileText,
      color: 'bg-blue-50 hover:bg-blue-100 border-blue-200',
      iconColor: 'text-blue-600',
    },
    {
      title: 'فاتورة رقمية',
      description: 'إنشاء فاتورة رقمية تفاعلية',
      href: '/invoices/digital/create',
      icon: CreditCard,
      color: 'bg-green-50 hover:bg-green-100 border-green-200',
      iconColor: 'text-green-600',
    },
    {
      title: 'إضافة عميل',
      description: 'إضافة عميل جديد للنظام',
      href: '/clients/create',
      icon: Users,
      color: 'bg-purple-50 hover:bg-purple-100 border-purple-200',
      iconColor: 'text-purple-600',
    },
    {
      title: 'إضافة شركة',
      description: 'إضافة شركة جديدة',
      href: '/companies/create',
      icon: Building,
      color: 'bg-orange-50 hover:bg-orange-100 border-orange-200',
      iconColor: 'text-orange-600',
    },
    {
      title: 'إدارة الوسطاء',
      description: 'إضافة وإدارة الوسطاء والممولين',
      href: '/brokers',
      icon: Target,
      color: 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200',
      iconColor: 'text-indigo-600',
    },
    {
      title: 'التقارير المالية',
      description: 'عرض التقارير والإحصائيات',
      href: '/finance/reports',
      icon: BarChart3,
      color: 'bg-cyan-50 hover:bg-cyan-100 border-cyan-200',
      iconColor: 'text-cyan-600',
    },
  ];

  return (
    <div className="space-y-6 p-6">
      {/* Welcome Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          مرحباً بك في نظام إدارة الفواتير
        </h1>
        <p className="text-lg text-gray-600">
          نظرة عامة شاملة على أعمالك وإحصائياتك
        </p>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex justify-center items-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="mr-2">جاري تحميل البيانات...</span>
        </div>
      )}

      {/* Error state */}
      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">{error}</AlertDescription>
        </Alert>
      )}

      {!loading && (
        <>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الفواتير</CardTitle>
            <Receipt className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.total_invoices}</div>
            <p className="text-xs text-muted-foreground">فاتورة إجمالية</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-red-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الفواتير غير المدفوعة</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.unpaid_invoices}</div>
            <p className="text-xs text-muted-foreground">فاتورة غير مدفوعة</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-yellow-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">مدفوعة جزئياً</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.partial_paid_invoices}</div>
            <p className="text-xs text-muted-foreground">فاتورة مدفوعة جزئياً</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">فواتير اليوم</CardTitle>
            <Calendar className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.today_invoices}</div>
            <p className="text-xs text-muted-foreground">فاتورة اليوم</p>
          </CardContent>
        </Card>
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              الإيرادات الإجمالية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 mb-2">
              {formatCurrency(stats.total_revenue)}
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="h-4 w-4 text-green-500" />
              <span className="text-green-600">+12.5%</span>
              <span className="text-muted-foreground">عن الشهر الماضي</span>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              المبالغ المستحقة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600 mb-2">
              {formatCurrency(stats.outstanding_amount)}
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendingDown className="h-4 w-4 text-red-500" />
              <span className="text-red-600">-3.2%</span>
              <span className="text-muted-foreground">عن الشهر الماضي</span>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>إحصائيات سريعة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">العملاء</span>
              <span className="font-medium">{stats.total_clients}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">الشركات</span>
              <span className="font-medium">{stats.total_companies}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">الوسطاء</span>
              <span className="font-medium">{stats.total_brokers}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            الوصول السريع
          </CardTitle>
          <CardDescription>
            اختصارات للمهام الأكثر استخداماً في النظام
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action) => (
              <Button
                key={action.title}
                variant="outline"
                className={`${action.color} h-auto p-4 flex flex-col items-start space-y-2 text-right`}
                asChild
              >
                <Link href={action.href}>
                  <action.icon className={`h-6 w-6 ${action.iconColor}`} />
                  <div>
                    <div className="font-medium">{action.title}</div>
                    <div className="text-sm text-muted-foreground">
                      {action.description}
                    </div>
                  </div>
                </Link>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Invoices */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              آخر 10 فواتير
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/invoices/registers">
                عرض الكل
              </Link>
            </Button>
          </CardTitle>
          <CardDescription>
            آخر الفواتير التي تم إنشاؤها في النظام
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>رقم الفاتورة</TableHead>
                  <TableHead>اسم العميل</TableHead>
                  <TableHead>المبلغ</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>تاريخ الإنشاء</TableHead>
                  <TableHead>تاريخ الاستحقاق</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">
                      {invoice.invoice_number}
                    </TableCell>
                    <TableCell>{invoice.client_name}</TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(invoice.amount)}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(invoice.status)}
                    </TableCell>
                    <TableCell>{formatDate(invoice.created_at)}</TableCell>
                    <TableCell>{formatDate(invoice.due_date)}</TableCell>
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
        </>
      )}
    </div>
  );
}