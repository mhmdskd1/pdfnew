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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DatePicker } from '@/components/ui/date-picker';
import { 
  Calendar,
  Download,
  FileText,
  PieChart,
  BarChart3,
  TrendingUp,
  Filter,
  Search,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign
} from 'lucide-react';

interface ReportData {
  id: string;
  name: string;
  type: string;
  generated_at: string;
  date_range: string;
  status: 'completed' | 'generating' | 'failed';
  file_size?: string;
  download_url?: string;
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  type: 'aging' | 'collection' | 'financial_summary' | 'risk_assessment' | 'payment_analysis';
  parameters: string[];
}

export default function FinanceReportsPage() {
  const [reports, setReports] = useState<ReportData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [reportParameters, setReportParameters] = useState({
    start_date: '',
    end_date: '',
    company_filter: '',
    status_filter: '',
    format: 'pdf',
  });

  const reportTemplates: ReportTemplate[] = [
    {
      id: 'aging_report',
      name: 'تقرير أعمار الديون',
      description: 'تحليل تفصيلي لأعمار المبالغ المستحقة حسب فئات زمنية',
      type: 'aging',
      parameters: ['date_range', 'company_filter', 'aging_categories'],
    },
    {
      id: 'collection_report',
      name: 'تقرير التحصيل',
      description: 'تحليل معدلات التحصيل والاتجاهات الشهرية',
      type: 'collection',
      parameters: ['date_range', 'payment_methods', 'collection_efficiency'],
    },
    {
      id: 'financial_summary',
      name: 'الملخص المالي',
      description: 'نظرة عامة شاملة على الوضع المالي',
      type: 'financial_summary',
      parameters: ['date_range', 'include_charts', 'currency'],
    },
    {
      id: 'risk_assessment',
      name: 'تقييم المخاطر',
      description: 'تحليل مخاطر الائتمان وتصنيف الشركات',
      type: 'risk_assessment',
      parameters: ['risk_categories', 'threshold_amounts', 'company_status'],
    },
    {
      id: 'payment_analysis',
      name: 'تحليل طرق الدفع',
      description: 'إحصائيات مفصلة حول طرق الدفع المختلفة',
      type: 'payment_analysis',
      parameters: ['date_range', 'payment_methods', 'geographical_analysis'],
    },
  ];

  const mockReports: ReportData[] = [
    {
      id: '1',
      name: 'تقرير أعمار الديون - يناير 2024',
      type: 'aging_report',
      generated_at: '2024-01-20T10:30:00Z',
      date_range: '2024-01-01 إلى 2024-01-31',
      status: 'completed',
      file_size: '2.3 MB',
      download_url: '/reports/aging_jan_2024.pdf',
    },
    {
      id: '2',
      name: 'تقرير التحصيل الشهري',
      type: 'collection_report',
      generated_at: '2024-01-15T14:45:00Z',
      date_range: '2023-12-01 إلى 2024-01-15',
      status: 'completed',
      file_size: '1.8 MB',
      download_url: '/reports/collection_monthly.pdf',
    },
    {
      id: '3',
      name: 'الملخص المالي الربعي',
      type: 'financial_summary',
      generated_at: '2024-01-18T09:15:00Z',
      date_range: 'Q4 2023',
      status: 'generating',
    },
    {
      id: '4',
      name: 'تقييم المخاطر الائتمانية',
      type: 'risk_assessment',
      generated_at: '2024-01-12T16:20:00Z',
      date_range: '2024-01-01 إلى 2024-01-12',
      status: 'failed',
    },
  ];

  useEffect(() => {
    // Simulate loading reports
    setLoading(true);
    setTimeout(() => {
      setReports(mockReports);
      setLoading(false);
    }, 1000);
  }, []);

  const generateReport = async () => {
    if (!selectedTemplate) {
      setError('يرجى اختيار نوع التقرير');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/finance/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          report_type: selectedTemplate,
          date_range: `${reportParameters.start_date} إلى ${reportParameters.end_date}`,
          filters: {
            company: reportParameters.company_filter,
            status: reportParameters.status_filter,
          },
          format: reportParameters.format,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Add new report to the list
        const newReport: ReportData = {
          id: Date.now().toString(),
          name: reportTemplates.find(t => t.id === selectedTemplate)?.name || 'تقرير جديد',
          type: selectedTemplate,
          generated_at: new Date().toISOString(),
          date_range: `${reportParameters.start_date} إلى ${reportParameters.end_date}`,
          status: 'generating',
        };

        setReports(prev => [newReport, ...prev]);
        
        // Simulate completion after 3 seconds
        setTimeout(() => {
          setReports(prev => prev.map(r => 
            r.id === newReport.id 
              ? { ...r, status: 'completed' as const, file_size: '1.5 MB', download_url: '/reports/generated.pdf' }
              : r
          ));
        }, 3000);

        setError('');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('خطأ في إنشاء التقرير');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusStyles = {
      completed: { class: 'bg-green-500', icon: CheckCircle, text: 'مكتمل' },
      generating: { class: 'bg-blue-500', icon: Clock, text: 'جاري الإنشاء' },
      failed: { class: 'bg-red-500', icon: AlertTriangle, text: 'فشل' },
    };

    const config = statusStyles[status as keyof typeof statusStyles];
    const Icon = config.icon;

    return (
      <Badge className={`${config.class} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {config.text}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getReportIcon = (type: string) => {
    const icons = {
      aging_report: Clock,
      collection_report: TrendingUp,
      financial_summary: DollarSign,
      risk_assessment: AlertTriangle,
      payment_analysis: PieChart,
    };

    const Icon = icons[type as keyof typeof icons] || FileText;
    return <Icon className="h-4 w-4" />;
  };

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">التقارير المالية</h1>
          <p className="text-muted-foreground">
            إنشاء وإدارة التقارير المالية التفصيلية
          </p>
        </div>
        <Button 
          onClick={generateReport}
          disabled={loading || !selectedTemplate}
          className="flex items-center gap-2"
        >
          {loading ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <FileText className="h-4 w-4" />
          )}
          إنشاء تقرير جديد
        </Button>
      </div>

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">{error}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="generate" className="space-y-4">
        <TabsList>
          <TabsTrigger value="generate">إنشاء تقرير</TabsTrigger>
          <TabsTrigger value="reports">التقارير المحفوظة</TabsTrigger>
          <TabsTrigger value="templates">قوالب التقارير</TabsTrigger>
        </TabsList>

        <TabsContent value="generate" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>إنشاء تقرير جديد</CardTitle>
              <CardDescription>اختر نوع التقرير والمعايير المطلوبة</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="report-template">نوع التقرير</Label>
                  <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر نوع التقرير" />
                    </SelectTrigger>
                    <SelectContent>
                      {reportTemplates.map((template) => (
                        <SelectItem key={template.id} value={template.id}>
                          <div className="flex items-center gap-2">
                            {getReportIcon(template.type)}
                            {template.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="format">صيغة التقرير</Label>
                  <Select 
                    value={reportParameters.format} 
                    onValueChange={(value) => setReportParameters(prev => ({ ...prev, format: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="excel">Excel</SelectItem>
                      <SelectItem value="csv">CSV</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="start-date">تاريخ البداية</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={reportParameters.start_date}
                    onChange={(e) => setReportParameters(prev => ({ ...prev, start_date: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="end-date">تاريخ النهاية</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={reportParameters.end_date}
                    onChange={(e) => setReportParameters(prev => ({ ...prev, end_date: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company-filter">فلترة الشركات</Label>
                  <Input
                    id="company-filter"
                    placeholder="اسم الشركة (اختياري)"
                    value={reportParameters.company_filter}
                    onChange={(e) => setReportParameters(prev => ({ ...prev, company_filter: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status-filter">حالة الدفع</Label>
                  <Select 
                    value={reportParameters.status_filter} 
                    onValueChange={(value) => setReportParameters(prev => ({ ...prev, status_filter: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="جميع الحالات" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">جميع الحالات</SelectItem>
                      <SelectItem value="current">جاري</SelectItem>
                      <SelectItem value="overdue">متأخر</SelectItem>
                      <SelectItem value="critical">حرج</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {selectedTemplate && (
                <div className="mt-6 p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">
                    {reportTemplates.find(t => t.id === selectedTemplate)?.name}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {reportTemplates.find(t => t.id === selectedTemplate)?.description}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>التقارير المحفوظة</CardTitle>
              <CardDescription>جميع التقارير المُنشأة مسبقاً</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>اسم التقرير</TableHead>
                      <TableHead>النوع</TableHead>
                      <TableHead>الفترة الزمنية</TableHead>
                      <TableHead>تاريخ الإنشاء</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead>الحجم</TableHead>
                      <TableHead>الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reports.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {getReportIcon(report.type)}
                            {report.name}
                          </div>
                        </TableCell>
                        <TableCell>
                          {reportTemplates.find(t => t.id === report.type)?.name || report.type}
                        </TableCell>
                        <TableCell>{report.date_range}</TableCell>
                        <TableCell>{formatDate(report.generated_at)}</TableCell>
                        <TableCell>
                          {getStatusBadge(report.status)}
                        </TableCell>
                        <TableCell>{report.file_size || '-'}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {report.status === 'completed' && (
                              <Button variant="ghost" size="sm">
                                <Download className="h-4 w-4" />
                              </Button>
                            )}
                            <Button variant="ghost" size="sm">
                              <RefreshCw className="h-4 w-4" />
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

        <TabsContent value="templates" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reportTemplates.map((template) => (
              <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {getReportIcon(template.type)}
                    {template.name}
                  </CardTitle>
                  <CardDescription>{template.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <h5 className="text-sm font-medium">المعايير المطلوبة:</h5>
                    <div className="flex flex-wrap gap-1">
                      {template.parameters.map((param) => (
                        <Badge key={param} variant="outline" className="text-xs">
                          {param === 'date_range' && 'فترة زمنية'}
                          {param === 'company_filter' && 'فلترة الشركات'}
                          {param === 'aging_categories' && 'فئات الأعمار'}
                          {param === 'payment_methods' && 'طرق الدفع'}
                          {param === 'collection_efficiency' && 'كفاءة التحصيل'}
                          {param === 'include_charts' && 'الرسوم البيانية'}
                          {param === 'currency' && 'العملة'}
                          {param === 'risk_categories' && 'فئات المخاطر'}
                          {param === 'threshold_amounts' && 'مبالغ الحد الأدنى'}
                          {param === 'company_status' && 'حالة الشركة'}
                          {param === 'geographical_analysis' && 'تحليل جغرافي'}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <Button 
                    className="w-full mt-4" 
                    variant="outline"
                    onClick={() => setSelectedTemplate(template.id)}
                  >
                    استخدام هذا القالب
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}