'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  DollarSign,
  Plus,
  Calendar,
  Building2,
  TrendingDown,
  Download,
  Search,
  Filter,
  RefreshCw
} from 'lucide-react';
import { ExpenseFormData, expenseSchema } from '@/types';

// دالة مساعدة لتنسيق التاريخ
const formatDate = (date: string | Date) => {
  const d = new Date(date);
  return d.toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
};

const formatDateTime = (date: string | Date) => {
  const d = new Date(date);
  return d.toLocaleString('ar-SA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

interface Company {
  id: string;
  name: string;
}

interface Expense {
  id: string;
  companyId: string;
  companyName: string;
  amount: number;
  reason: string;
  description?: string;
  createdAt: string;
}

interface ExpenseSummary {
  companyId: string;
  companyName: string;
  totalAmount: number;
  expenseCount: number;
}

interface ExpensesData {
  expenses: Expense[];
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
  summary: ExpenseSummary[];
  companies: Company[];
}

export default function ExpensesPage() {
  const [expensesData, setExpensesData] = useState<ExpensesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [filters, setFilters] = useState({
    companyId: '',
    startDate: '',
    endDate: '',
    page: 1,
  });
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
  });

  const selectedCompanyId = watch('companyId');

  // Load expenses data
  const loadExpenses = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      if (filters.companyId) params.append('companyId', filters.companyId);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      params.append('page', filters.page.toString());
      params.append('limit', '20');

      const response = await fetch(`/api/finance/expenses?${params}`);
      const result = await response.json();

      if (result.success) {
        setExpensesData(result.data);
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({
        title: 'خطأ',
        description: 'فشل في تحميل بيانات المصاريف',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Create new expense
  const createExpense = async (data: ExpenseFormData) => {
    try {
      setSubmitting(true);
      const response = await fetch('/api/finance/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        toast({
          title: 'تم بنجاح',
          description: 'تم إضافة المصروف بنجاح',
        });
        setShowCreateDialog(false);
        reset();
        loadExpenses();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({
        title: 'خطأ',
        description: 'فشل في إضافة المصروف',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Export expenses report
  const exportExpenses = async (companyId?: string) => {
    try {
      const params = new URLSearchParams();
      if (companyId) params.append('companyId', companyId);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      params.append('limit', '1000'); // Export all

      const response = await fetch(`/api/finance/expenses?${params}`);
      const result = await response.json();

      if (result.success) {
        const expenses = result.data.expenses;
        const companyName = companyId 
          ? expensesData?.companies.find(c => c.id === companyId)?.name || 'الشركة'
          : 'جميع الشركات';

        // Create CSV content
        const csvContent = [
          'التاريخ,الشركة,المبلغ,السبب,التفاصيل',
          ...expenses.map((expense: Expense) => [
            formatDateTime(expense.createdAt),
            expense.companyName,
            expense.amount,
            expense.reason,
            expense.description || ''
          ].join(','))
        ].join('\n');

        // Download file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `مصاريف_${companyName}_${formatDate(new Date())}.csv`;
        link.click();

        toast({
          title: 'تم بنجاح',
          description: 'تم تصدير تقرير المصاريف',
        });
      }
    } catch (error) {
      toast({
        title: 'خطأ',
        description: 'فشل في تصدير التقرير',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    loadExpenses();
  }, [filters]);

  if (loading && !expensesData) {
    return (
      <div className="flex items-center justify-center h-96">
        <RefreshCw className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const totalExpenses = expensesData?.summary.reduce((sum, item) => sum + Number(item.totalAmount), 0) || 0;

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">المصاريف</h1>
          <p className="text-gray-600 mt-1">إدارة مصاريف الشركات</p>
        </div>
        
        <div className="flex gap-3">
          <Button
            onClick={() => exportExpenses()}
            variant="outline"
            size="sm"
          >
            <Download className="h-4 w-4 mr-2" />
            تصدير الكل
          </Button>
          
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                إضافة مصروف
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>إضافة مصروف جديد</DialogTitle>
                <DialogDescription>
                  أدخل تفاصيل المصروف الجديد
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmit(createExpense)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="companyId">الشركة *</Label>
                  <Select
                    value={selectedCompanyId}
                    onValueChange={(value) => setValue('companyId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الشركة" />
                    </SelectTrigger>
                    <SelectContent>
                      {expensesData?.companies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.companyId && (
                    <p className="text-sm text-red-600">{errors.companyId.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">المبلغ *</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    {...register('amount', { valueAsNumber: true })}
                  />
                  {errors.amount && (
                    <p className="text-sm text-red-600">{errors.amount.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reason">سبب المصروف *</Label>
                  <Input
                    id="reason"
                    placeholder="مثال: إيجار المكتب، فواتير كهرباء..."
                    {...register('reason')}
                  />
                  {errors.reason && (
                    <p className="text-sm text-red-600">{errors.reason.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">تفاصيل إضافية</Label>
                  <Textarea
                    id="description"
                    placeholder="تفاصيل اختيارية..."
                    rows={3}
                    {...register('description')}
                  />
                </div>

                <div className="flex gap-3">
                  <Button type="submit" disabled={submitting} className="flex-1">
                    {submitting ? 'جاري الحفظ...' : 'حفظ المصروف'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreateDialog(false)}
                  >
                    إلغاء
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">إجمالي المصاريف</p>
                <p className="text-2xl font-bold text-red-600">
                  {totalExpenses.toLocaleString('ar-SA', {
                    style: 'currency',
                    currency: 'SAR',
                  })}
                </p>
              </div>
              <TrendingDown className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">عدد المصاريف</p>
                <p className="text-2xl font-bold text-blue-600">
                  {expensesData?.pagination.totalCount || 0}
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
                <p className="text-sm font-medium text-gray-600">عدد الشركات</p>
                <p className="text-2xl font-bold text-green-600">
                  {expensesData?.summary.length || 0}
                </p>
              </div>
              <Building2 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">متوسط المصروف</p>
                <p className="text-2xl font-bold text-orange-600">
                  {expensesData?.pagination.totalCount ? 
                    (totalExpenses / expensesData.pagination.totalCount).toLocaleString('ar-SA', {
                      style: 'currency',
                      currency: 'SAR',
                    }) : 'ر.س 0'
                  }
                </p>
              </div>
              <Calendar className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            تصفية النتائج
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>الشركة</Label>
              <Select
                value={filters.companyId}
                onValueChange={(value) => setFilters(prev => ({ ...prev, companyId: value, page: 1 }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="جميع الشركات" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">جميع الشركات</SelectItem>
                  {expensesData?.companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>من تاريخ</Label>
              <Input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value, page: 1 }))}
              />
            </div>

            <div className="space-y-2">
              <Label>إلى تاريخ</Label>
              <Input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value, page: 1 }))}
              />
            </div>

            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => setFilters({ companyId: '', startDate: '', endDate: '', page: 1 })}
                className="w-full"
              >
                مسح التصفية
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="expenses" className="space-y-6">
        <TabsList>
          <TabsTrigger value="expenses">قائمة المصاريف</TabsTrigger>
          <TabsTrigger value="summary">ملخص حسب الشركة</TabsTrigger>
        </TabsList>

        <TabsContent value="expenses">
          <Card>
            <CardHeader>
              <CardTitle>المصاريف</CardTitle>
              <CardDescription>
                عرض جميع المصاريف مع إمكانية التصفية والتصدير
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>التاريخ</TableHead>
                      <TableHead>الشركة</TableHead>
                      <TableHead>المبلغ</TableHead>
                      <TableHead>السبب</TableHead>
                      <TableHead>التفاصيل</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expensesData?.expenses.map((expense) => (
                      <TableRow key={expense.id}>
                        <TableCell>
                          {formatDateTime(expense.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{expense.companyName}</Badge>
                        </TableCell>
                        <TableCell className="font-semibold text-red-600">
                          ر.س {Number(expense.amount).toLocaleString()}
                        </TableCell>
                        <TableCell>{expense.reason}</TableCell>
                        <TableCell className="max-w-xs truncate">
                          {expense.description || '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {expensesData?.expenses.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    لا توجد مصاريف مسجلة
                  </div>
                )}
              </div>

              {/* Pagination */}
              {expensesData && expensesData.pagination.totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
                    disabled={filters.page === 1}
                  >
                    السابق
                  </Button>
                  
                  <span className="flex items-center px-3 text-sm">
                    صفحة {filters.page} من {expensesData.pagination.totalPages}
                  </span>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
                    disabled={filters.page === expensesData.pagination.totalPages}
                  >
                    التالي
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="summary">
          <Card>
            <CardHeader>
              <CardTitle>ملخص المصاريف حسب الشركة</CardTitle>
              <CardDescription>
                عرض إجمالي المصاريف لكل شركة مع إمكانية التصدير المنفصل
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>الشركة</TableHead>
                      <TableHead>عدد المصاريف</TableHead>
                      <TableHead>إجمالي المصاريف</TableHead>
                      <TableHead>الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expensesData?.summary.map((summary) => (
                      <TableRow key={summary.companyId}>
                        <TableCell>
                          <Badge variant="secondary">{summary.companyName}</Badge>
                        </TableCell>
                        <TableCell>{summary.expenseCount}</TableCell>
                        <TableCell className="font-semibold text-red-600">
                          ر.س {Number(summary.totalAmount).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => exportExpenses(summary.companyId)}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            تصدير
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {expensesData?.summary.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    لا توجد بيانات لعرضها
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}