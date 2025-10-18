'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Edit, 
  Trash2, 
  UserCheck, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Building,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  AlertTriangle,
  CheckCircle,
  Search,
  Filter
} from 'lucide-react';

interface Broker {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  company_name?: string;
  broker_type: 'broker' | 'financier';
  commission_rate: number;
  opening_balance: number;
  current_balance: number;
  total_transactions: number;
  status: 'active' | 'inactive';
  created_at: string;
  notes?: string;
}

export default function BrokersPage() {
  const [brokers, setBrokers] = useState<Broker[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBroker, setEditingBroker] = useState<Broker | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    company_name: '',
    broker_type: 'broker' as 'broker' | 'financier',
    commission_rate: 0,
    opening_balance: 0,
    notes: '',
  });

  useEffect(() => {
    fetchBrokers();
  }, []);

  const fetchBrokers = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/intermediaries');
      const data = await response.json();

      if (data.success) {
        // تحويل البيانات من API إلى تنسيق Broker
        const mappedBrokers: Broker[] = data.data.map((item: any) => ({
          id: item.id,
          name: item.name,
          email: item.email,
          phone: item.phone,
          address: item.address || 'غير محدد',
          company_name: item.company_name,
          broker_type: item.type === 'funder' ? 'financier' : 'broker',
          commission_rate: item.commission_rate || 0,
          opening_balance: item.opening_balance || 0,
          current_balance: item.current_balance || item.opening_balance || 0,
          total_transactions: item.total_transactions || 0,
          status: item.status || 'active',
          created_at: item.createdAt || new Date().toISOString().split('T')[0],
          notes: item.notes,
        }));
        setBrokers(mappedBrokers);
      } else {
        setError(data.message || 'خطأ في جلب بيانات الوسطاء');
      }
    } catch (err) {
      setError('خطأ في جلب بيانات الوسطاء');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const brokerData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        company_name: formData.company_name,
        type: formData.broker_type === 'financier' ? 'funder' : 'intermediary',
        commission_rate: formData.commission_rate,
        opening_balance: formData.opening_balance,
        notes: formData.notes,
      };

      const url = editingBroker ? `/api/intermediaries/${editingBroker.id}` : '/api/intermediaries';
      const method = editingBroker ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(brokerData),
      });

      const result = await response.json();

      if (result.success) {
        await fetchBrokers(); // إعادة جلب البيانات
        setIsDialogOpen(false);
        setEditingBroker(null);
        // Reset form
        setFormData({
          name: '',
          email: '',
          phone: '',
          address: '',
          company_name: '',
          broker_type: 'broker',
          commission_rate: 0,
          opening_balance: 0,
          notes: '',
        });
        setError('');
      } else {
        setError(result.message || 'خطأ في حفظ بيانات الوسيط');
      }
    } catch (err) {
      setError('خطأ في حفظ بيانات الوسيط');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (broker: Broker) => {
    setEditingBroker(broker);
    setFormData({
      name: broker.name,
      email: broker.email,
      phone: broker.phone,
      address: broker.address,
      company_name: broker.company_name || '',
      broker_type: broker.broker_type,
      commission_rate: broker.commission_rate,
      opening_balance: broker.opening_balance,
      notes: broker.notes || '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (brokerId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الوسيط؟')) return;

    try {
      const response = await fetch(`/api/intermediaries/${brokerId}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (result.success) {
        await fetchBrokers(); // إعادة جلب البيانات
      } else {
        setError(result.message || 'خطأ في حذف الوسيط');
      }
    } catch (err) {
      setError('خطأ في حذف الوسيط');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR',
    }).format(amount);
  };

  const getTypeLabel = (type: string) => {
    return type === 'broker' ? 'وسيط' : 'ممول';
  };

  const getTypeBadge = (type: string) => {
    return type === 'broker' 
      ? <Badge className="bg-blue-500">وسيط</Badge>
      : <Badge className="bg-green-500">ممول</Badge>;
  };

  const getBalanceIndicator = (current: number, opening: number) => {
    const change = current - opening;
    const isPositive = change >= 0;
    
    return (
      <div className={`flex items-center gap-1 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {isPositive ? (
          <TrendingUp className="h-4 w-4" />
        ) : (
          <TrendingDown className="h-4 w-4" />
        )}
        <span className="text-sm font-medium">
          {formatCurrency(Math.abs(change))}
        </span>
      </div>
    );
  };

  const filteredBrokers = brokers.filter(broker => {
    const matchesSearch = searchTerm === '' || 
      broker.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      broker.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (broker.company_name && broker.company_name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = typeFilter === '' || broker.broker_type === typeFilter;
    
    return matchesSearch && matchesType;
  });

  const totalStats = {
    total_brokers: brokers.length,
    active_brokers: brokers.filter(b => b.status === 'active').length,
    total_balance: brokers.reduce((sum, b) => sum + b.current_balance, 0),
    total_transactions: brokers.reduce((sum, b) => sum + b.total_transactions, 0),
  };

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">الوسطاء والممولين</h1>
          <p className="text-muted-foreground">
            إدارة الوسطاء والممولين مع تتبع الأرصدة والعمولات
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              إضافة وسيط/ممول
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingBroker ? 'تعديل الوسيط/الممول' : 'إضافة وسيط/ممول جديد'}
              </DialogTitle>
              <DialogDescription>
                أدخل المعلومات الأساسية للوسيط أو الممول
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">الاسم الكامل *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({...prev, name: e.target.value}))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({...prev, email: e.target.value}))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">رقم الهاتف *</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({...prev, phone: e.target.value}))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company_name">اسم الشركة (اختياري)</Label>
                  <Input
                    id="company_name"
                    value={formData.company_name}
                    onChange={(e) => setFormData(prev => ({...prev, company_name: e.target.value}))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="broker_type">نوع الحساب *</Label>
                  <Select 
                    value={formData.broker_type}
                    onValueChange={(value: 'broker' | 'financier') => 
                      setFormData(prev => ({...prev, broker_type: value}))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="broker">وسيط</SelectItem>
                      <SelectItem value="financier">ممول</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="commission_rate">نسبة العمولة (%)</Label>
                  <Input
                    id="commission_rate"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.commission_rate}
                    onChange={(e) => setFormData(prev => ({...prev, commission_rate: parseFloat(e.target.value) || 0}))}
                  />
                </div>

                <div className="space-y-2 md:col-span-1">
                  <Label htmlFor="opening_balance">الرصيد الافتتاحي (ريال)</Label>
                  <Input
                    id="opening_balance"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.opening_balance}
                    onChange={(e) => setFormData(prev => ({...prev, opening_balance: parseFloat(e.target.value) || 0}))}
                  />
                  <p className="text-xs text-muted-foreground">
                    سيتم إضافة هذا المبلغ كرصيد ابتدائي للوسيط
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">العنوان *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({...prev, address: e.target.value}))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">ملاحظات (اختياري)</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({...prev, notes: e.target.value}))}
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setIsDialogOpen(false);
                    setEditingBroker(null);
                  }}
                >
                  إلغاء
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'جاري الحفظ...' : (editingBroker ? 'تحديث' : 'إضافة')}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">{error}</AlertDescription>
        </Alert>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الوسطاء</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStats.total_brokers}</div>
            <p className="text-xs text-muted-foreground">
              {totalStats.active_brokers} نشط
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الأرصدة</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalStats.total_balance)}
            </div>
            <p className="text-xs text-muted-foreground">
              الأرصدة الحالية
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المعاملات</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStats.total_transactions}</div>
            <p className="text-xs text-muted-foreground">
              معاملة منجزة
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">متوسط العمولة</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {brokers.length > 0 
                ? (brokers.reduce((sum, b) => sum + b.commission_rate, 0) / brokers.length).toFixed(1)
                : '0.0'
              }%
            </div>
            <p className="text-xs text-muted-foreground">
              نسبة متوسطة
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الوسطاء والممولين</CardTitle>
          <CardDescription>عرض وإدارة جميع الوسطاء والممولين المسجلين</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search and Filter */}
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="البحث عن وسيط أو ممول..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="فلترة حسب النوع" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">جميع الأنواع</SelectItem>
                <SelectItem value="broker">وسطاء</SelectItem>
                <SelectItem value="financier">ممولين</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Brokers Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الاسم</TableHead>
                  <TableHead>النوع</TableHead>
                  <TableHead>الشركة</TableHead>
                  <TableHead>نسبة العمولة</TableHead>
                  <TableHead>الرصيد الافتتاحي</TableHead>
                  <TableHead>الرصيد الحالي</TableHead>
                  <TableHead>التغيير</TableHead>
                  <TableHead>المعاملات</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBrokers.map((broker) => (
                  <TableRow key={broker.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{broker.name}</div>
                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {broker.email}
                        </div>
                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {broker.phone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {getTypeBadge(broker.broker_type)}
                    </TableCell>
                    <TableCell>
                      {broker.company_name ? (
                        <div className="flex items-center gap-1">
                          <Building className="h-3 w-3" />
                          {broker.company_name}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {broker.commission_rate}%
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {formatCurrency(broker.opening_balance)}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(broker.current_balance)}
                    </TableCell>
                    <TableCell>
                      {getBalanceIndicator(broker.current_balance, broker.opening_balance)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {broker.total_transactions}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(broker)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(broker.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredBrokers.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              لا توجد نتائج مطابقة لبحثك
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}