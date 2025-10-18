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
import { 
  Download,
  FileText,
  Filter,
  Search,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  Euro,
  Building2,
  UserCheck,
  TrendingUp,
  TrendingDown,
  Wallet
} from 'lucide-react';

interface EntityData {
  id: string;
  name: string;
  type: 'intermediary' | 'financier' | 'company';
  email: string;
  phone: string;
  total_transactions: number;
  total_amount: number;
  currency: string;
}

interface Transaction {
  id: string;
  transaction_number: string;
  type: 'invoice' | 'payment' | 'commission' | 'profit_share';
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'cancelled';
  date: string;
  description: string;
  related_invoice?: string;
}

export default function EntityReportPage() {
  const [entities, setEntities] = useState<EntityData[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedEntity, setSelectedEntity] = useState('');
  const [entityType, setEntityType] = useState('');
  const [filters, setFilters] = useState({
    start_date: '',
    end_date: '',
    transaction_type: '',
    status_filter: ''
  });

  const mockEntities: EntityData[] = [
    {
      id: '1',
      name: 'وسيط التجارة المتقدم',
      type: 'intermediary',
      email: 'contact@advanced-trade.nl',
      phone: '+31-20-1234567',
      total_transactions: 25,
      total_amount: 125000,
      currency: 'EUR'
    },
    {
      id: '2',
      name: 'شركة التمويل الأوروبي',
      type: 'financier',
      email: 'info@euro-finance.nl',
      phone: '+31-20-2345678',
      total_transactions: 18,
      total_amount: 89000,
      currency: 'EUR'
    },
    {
      id: '3',
      name: 'شركتنا للاستشارات',
      type: 'company',
      email: 'admin@our-company.nl',
      phone: '+31-20-3456789',
      total_transactions: 42,
      total_amount: 320000,
      currency: 'EUR'
    }
  ];

  const mockTransactions: Transaction[] = [
    {
      id: '1',
      transaction_number: 'TXN-2024-001',
      type: 'invoice',
      amount: 15000,
      currency: 'EUR',
      status: 'completed',
      date: '2024-01-15',
      description: 'فاتورة خدمات استشارية',
      related_invoice: 'INV-2024-001'
    },
    {
      id: '2',
      transaction_number: 'TXN-2024-002',
      type: 'commission',
      amount: 2250,
      currency: 'EUR',
      status: 'completed',
      date: '2024-01-20',
      description: 'عمولة وساطة - 15%',
      related_invoice: 'INV-2024-001'
    },
    {
      id: '3',
      transaction_number: 'TXN-2024-003',
      type: 'payment',
      amount: 8500,
      currency: 'EUR',
      status: 'pending',
      date: '2024-01-25',
      description: 'دفعة مقدمة للمشروع',
    },
    {
      id: '4',
      transaction_number: 'TXN-2024-004',
      type: 'profit_share',
      amount: 4200,
      currency: 'EUR',
      status: 'completed',
      date: '2024-02-01',
      description: 'حصة الأرباح - 21% VAT',
    }
  ];

  useEffect(() => {
    loadEntities();
  }, [entityType]);

  useEffect(() => {
    if (selectedEntity) {
      loadEntityTransactions();
    }
  }, [selectedEntity, filters]);

  const loadEntities = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      let filteredEntities = mockEntities;
      if (entityType) {
        filteredEntities = filteredEntities.filter(entity => entity.type === entityType);
      }
      
      setEntities(filteredEntities);
      setError('');
    } catch (err) {
      setError('خطأ في تحميل بيانات الجهات');
    } finally {
      setLoading(false);
    }
  };

  const loadEntityTransactions = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 600));
      
      let filteredTransactions = mockTransactions;
      
      // تطبيق الفلاتر
      if (filters.transaction_type) {
        filteredTransactions = filteredTransactions.filter(txn => 
          txn.type === filters.transaction_type
        );
      }
      
      if (filters.status_filter) {
        filteredTransactions = filteredTransactions.filter(txn => 
          txn.status === filters.status_filter
        );
      }
      
      setTransactions(filteredTransactions);
      setError('');
    } catch (err) {
      setError('خطأ في تحميل المعاملات');
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = async () => {
    try {
      const selectedEntityData = entities.find(e => e.id === selectedEntity);
      const response = await fetch('/api/reports/entity-report/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          format: 'excel',
          entity: selectedEntityData,
          transactions: transactions,
          filters
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Entity_Report_${selectedEntityData?.name}_${new Date().toISOString().split('T')[0]}.xlsx`;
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
      const selectedEntityData = entities.find(e => e.id === selectedEntity);
      const response = await fetch('/api/reports/entity-report/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          format: 'pdf',
          entity: selectedEntityData,
          transactions: transactions,
          filters
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Entity_Report_${selectedEntityData?.name}_${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      setError('خطأ في تصدير التقرير إلى PDF');
    }
  };

  const getEntityTypeBadge = (type: string) => {
    const typeConfig = {
      intermediary: { class: 'bg-blue-500 text-white', text: 'وسيط', icon: UserCheck },
      financier: { class: 'bg-green-500 text-white', text: 'ممول', icon: Wallet },
      company: { class: 'bg-purple-500 text-white', text: 'شركة', icon: Building2 },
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

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      completed: { class: 'bg-green-500 text-white', text: 'مكتمل', icon: CheckCircle },
      pending: { class: 'bg-yellow-500 text-white', text: 'معلق', icon: Clock },
      cancelled: { class: 'bg-red-500 text-white', text: 'ملغي', icon: AlertTriangle },
    };

    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;

    return (
      <Badge className={`${config.class} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {config.text}
      </Badge>
    );
  };

  const getTransactionTypeInfo = (type: string) => {
    const typeConfig = {
      invoice: { text: 'فاتورة', icon: FileText, color: 'text-blue-600' },
      payment: { text: 'دفعة', icon: TrendingDown, color: 'text-green-600' },
      commission: { text: 'عمولة', icon: TrendingUp, color: 'text-orange-600' },
      profit_share: { text: 'حصة أرباح', icon: Wallet, color: 'text-purple-600' },
    };

    return typeConfig[type as keyof typeof typeConfig];
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const selectedEntityData = entities.find(e => e.id === selectedEntity);
  const totalTransactionAmount = transactions.reduce((sum, txn) => sum + txn.amount, 0);
  const completedTransactions = transactions.filter(txn => txn.status === 'completed').length;

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">كشف وسيط / ممول / شركة</h1>
          <p className="text-muted-foreground">
            تقرير تفصيلي عن المعاملات والعمليات المرتبطة بجهة محددة
          </p>
        </div>
        {selectedEntity && (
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

      {/* Entity Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            اختيار الجهة والمعايير
          </CardTitle>
          <CardDescription>حدد نوع الجهة والاسم للحصول على تقرير مفصل</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="space-y-2">
              <Label htmlFor="entity-type">نوع الكيان</Label>
              <Select value={entityType} onValueChange={setEntityType}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر نوع الكيان" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="intermediary">وسيط</SelectItem>
                  <SelectItem value="financier">ممول</SelectItem>
                  <SelectItem value="company">شركة</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="entity-name">اسم الجهة</Label>
              <Select value={selectedEntity} onValueChange={setSelectedEntity} disabled={!entityType}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر اسم الجهة" />
                </SelectTrigger>
                <SelectContent>
                  {entities.map((entity) => (
                    <SelectItem key={entity.id} value={entity.id}>
                      <div className="flex items-center gap-2">
                        {getEntityTypeBadge(entity.type)}
                        {entity.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedEntity && (
            <div className="border-t pt-4">
              <h4 className="font-medium mb-4">فلترة المعاملات</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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

                <div className="space-y-2">
                  <Label htmlFor="transaction-type">نوع المعاملة</Label>
                  <Select 
                    value={filters.transaction_type} 
                    onValueChange={(value) => setFilters(prev => ({ ...prev, transaction_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="جميع الأنواع" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">جميع الأنواع</SelectItem>
                      <SelectItem value="invoice">فاتورة</SelectItem>
                      <SelectItem value="payment">دفعة</SelectItem>
                      <SelectItem value="commission">عمولة</SelectItem>
                      <SelectItem value="profit_share">حصة أرباح</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status-filter">حالة المعاملة</Label>
                  <Select 
                    value={filters.status_filter} 
                    onValueChange={(value) => setFilters(prev => ({ ...prev, status_filter: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="جميع الحالات" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">جميع الحالات</SelectItem>
                      <SelectItem value="completed">مكتمل</SelectItem>
                      <SelectItem value="pending">معلق</SelectItem>
                      <SelectItem value="cancelled">ملغي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-4">
                <Button onClick={loadEntityTransactions} variant="outline">
                  <Search className="h-4 w-4 mr-2" />
                  عرض التقرير
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Entity Details & Summary */}
      {selectedEntityData && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>معلومات الجهة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium mb-2">البيانات الأساسية</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>الاسم:</span>
                      <span className="font-medium">{selectedEntityData.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>النوع:</span>
                      {getEntityTypeBadge(selectedEntityData.type)}
                    </div>
                    <div className="flex justify-between">
                      <span>البريد الإلكتروني:</span>
                      <span className="font-medium">{selectedEntityData.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>الهاتف:</span>
                      <span className="font-medium">{selectedEntityData.phone}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">إحصائيات عامة</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>إجمالي المعاملات:</span>
                      <span className="font-bold text-blue-600">{selectedEntityData.total_transactions}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>إجمالي المبلغ:</span>
                      <span className="font-bold text-green-600">
                        {formatCurrency(selectedEntityData.total_amount, selectedEntityData.currency)}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">إحصائيات الفترة المحددة</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>عدد المعاملات:</span>
                      <span className="font-bold text-blue-600">{transactions.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>المعاملات المكتملة:</span>
                      <span className="font-bold text-green-600">{completedTransactions}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>إجمالي المبلغ:</span>
                      <span className="font-bold text-green-600">
                        {formatCurrency(totalTransactionAmount, 'EUR')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Transactions Table */}
          <Card>
            <CardHeader>
              <CardTitle>المعاملات والعمليات</CardTitle>
              <CardDescription>جميع المعاملات المرتبطة بهذه الجهة خلال الفترة المحددة</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center items-center h-32">
                  <RefreshCw className="h-6 w-6 animate-spin" />
                  <span className="mr-2">جاري تحميل المعاملات...</span>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>رقم العملية</TableHead>
                        <TableHead>النوع</TableHead>
                        <TableHead>المبلغ</TableHead>
                        <TableHead>الحالة</TableHead>
                        <TableHead>التاريخ</TableHead>
                        <TableHead>الوصف</TableHead>
                        <TableHead>الفاتورة المرتبطة</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transactions.map((transaction) => {
                        const typeInfo = getTransactionTypeInfo(transaction.type);
                        const TypeIcon = typeInfo.icon;
                        
                        return (
                          <TableRow key={transaction.id}>
                            <TableCell className="font-medium">
                              {transaction.transaction_number}
                            </TableCell>
                            <TableCell>
                              <div className={`flex items-center gap-2 ${typeInfo.color}`}>
                                <TypeIcon className="h-4 w-4" />
                                {typeInfo.text}
                              </div>
                            </TableCell>
                            <TableCell className="font-medium">
                              {formatCurrency(transaction.amount, transaction.currency)}
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(transaction.status)}
                            </TableCell>
                            <TableCell>{formatDate(transaction.date)}</TableCell>
                            <TableCell>{transaction.description}</TableCell>
                            <TableCell>
                              {transaction.related_invoice && (
                                <Badge variant="outline" className="text-blue-600">
                                  {transaction.related_invoice}
                                </Badge>
                              )}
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
        </>
      )}
    </div>
  );
}