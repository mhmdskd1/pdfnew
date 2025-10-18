'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { IntermediaryForm } from '@/components/forms/intermediary-form';
import { formatCurrency, formatDate } from '@/lib/utils';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  UserCheck,
  Mail,
  Phone,
  Wallet,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import type { Intermediary } from '@/types';

export default function IntermediariesPage() {
  const [showForm, setShowForm] = useState(false);
  const [selectedIntermediary, setSelectedIntermediary] = useState<Intermediary | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { hasPermission } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // جلب الوسطاء
  const { data: intermediaries, isLoading } = useQuery<Intermediary[]>({
    queryKey: ['intermediaries'],
    queryFn: async () => {
      const response = await fetch('/api/intermediaries', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      const result = await response.json();
      return result.data || [];
    },
  });

  // حذف وسيط
  const deleteIntermediaryMutation = useMutation({
    mutationFn: async (intermediaryId: string) => {
      const response = await fetch(`/api/intermediaries/${intermediaryId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: () => {
      toast({
        title: 'تم حذف الوسيط',
        description: 'تم حذف الوسيط بنجاح',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: ['intermediaries'] });
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ في الحذف',
        description: error.message,
        variant: 'error',
      });
    },
  });

  const handleEdit = (intermediary: Intermediary) => {
    setSelectedIntermediary(intermediary);
    setShowForm(true);
  };

  const handleDelete = async (intermediary: Intermediary) => {
    if (confirm(`هل أنت متأكد من حذف الوسيط "${intermediary.name}"؟`)) {
      deleteIntermediaryMutation.mutate(intermediary.id);
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setSelectedIntermediary(null);
  };

  // فلترة الوسطاء حسب البحث
  const filteredIntermediaries = intermediaries?.filter(intermediary =>
    intermediary.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    intermediary.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    intermediary.phone?.includes(searchTerm)
  ) || [];

  // حساب الإحصائيات
  const totalIntermediaries = intermediaries?.length || 0;
  const totalFinancers = intermediaries?.filter(i => i.type === 'financer').length || 0;
  const totalBalance = intermediaries?.reduce((sum, i) => sum + Number(i.currentBalance), 0) || 0;

  if (!hasPermission('manage_intermediaries')) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <UserCheck className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            غير مصرح لك
          </h3>
          <p className="text-gray-600">
            ليس لديك صلاحية لعرض صفحة الوسطاء والممولين
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* العنوان الرئيسي */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">الوسطاء والممولين</h1>
          <p className="text-gray-600 mt-2">
            إدارة الوسطاء والممولين وأرصدتهم
          </p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          إضافة وسيط جديد
        </Button>
      </div>

      {/* الإحصائيات السريعة */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الوسطاء</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalIntermediaries}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الممولين</CardTitle>
            <Wallet className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalFinancers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الأرصدة</CardTitle>
            {totalBalance >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(totalBalance)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الوسطاء</CardTitle>
            <Badge variant="secondary" className="text-xs">Active</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalIntermediaries - totalFinancers}</div>
          </CardContent>
        </Card>
      </div>

      {/* البحث والفلاتر */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="البحث في الوسطاء والممولين..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : filteredIntermediaries.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الاسم</TableHead>
                  <TableHead>النوع</TableHead>
                  <TableHead>معلومات الاتصال</TableHead>
                  <TableHead>الرصيد الحالي</TableHead>
                  <TableHead>تاريخ الإضافة</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredIntermediaries.map((intermediary) => (
                  <TableRow key={intermediary.id}>
                    <TableCell>
                      <div className="font-medium">{intermediary.name}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={intermediary.type === 'financer' ? "default" : "secondary"}>
                        {intermediary.type === 'financer' ? 'ممول' : 'وسيط'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {intermediary.email && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Mail className="h-3 w-3 mr-1" />
                            {intermediary.email}
                          </div>
                        )}
                        {intermediary.phone && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Phone className="h-3 w-3 mr-1" />
                            {intermediary.phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className={`font-medium ${Number(intermediary.currentBalance) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(Number(intermediary.currentBalance))}
                      </div>
                      <div className="text-xs text-gray-500">
                        افتتاحي: {formatCurrency(Number(intermediary.initialBalance))}
                      </div>
                    </TableCell>
                    <TableCell>
                      {formatDate(intermediary.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(intermediary)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(intermediary)}
                          disabled={deleteIntermediaryMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <UserCheck className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>
                {searchTerm ? 'لا توجد نتائج للبحث' : 'لا يوجد وسطاء بعد'}
              </p>
              {!searchTerm && (
                <Button 
                  onClick={() => setShowForm(true)} 
                  className="mt-4"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  إضافة أول وسيط
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* نموذج إضافة/تعديل الوسيط */}
      <IntermediaryForm
        open={showForm}
        onOpenChange={handleFormClose}
        intermediary={selectedIntermediary}
        onSuccess={handleFormClose}
      />
    </div>
  );
}