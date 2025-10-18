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
import { 
  Plus, 
  Edit, 
  Trash2, 
  Building, 
  Mail, 
  Phone, 
  MapPin, 
  CreditCard,
  Banknote,
  Users,
  Search,
  Upload,
  X,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

interface PaymentMethod {
  id?: string;
  // بيانات البنك الخاص بشركتنا
  our_bank_name: string;
  our_account_number: string;
  our_account_type: 'iban' | 'swift' | 'bic';
  // بيانات البنك الخاص بالعميل
  client_bank_name: string;
  client_account_number: string;
  client_account_type: 'iban' | 'swift' | 'bic';
  // ربط العميل
  client_name: string;
  client_id: string;
  // ترقيم الفواتير
  invoice_prefix: string;
  next_invoice_number: number;
}

interface Company {
  id: string;
  name: string;
  address: string;
  logo?: string;
  email: string;
  phone: string;
  // إعدادات الإيميل المخصص للإرسال التلقائي
  email_config?: {
    smtp_host: string;
    smtp_port: number;
    smtp_username: string;
    smtp_password: string;
    from_name: string;
    from_email: string;
  };
  payment_methods: PaymentMethod[];
  created_at: string;
  status: 'active' | 'inactive';
}

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    logo: '',
    email: '',
    phone: '',
    // إعدادات الإيميل المخصص
    smtp_host: '',
    smtp_port: 587,
    smtp_username: '',
    smtp_password: '',
    from_name: '',
    from_email: '',
  });

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      // بيانات البنك الخاص بشركتنا
      our_bank_name: '',
      our_account_number: '',
      our_account_type: 'iban' as const,
      // بيانات البنك الخاص بالعميل
      client_bank_name: '',
      client_account_number: '',
      client_account_type: 'iban' as const,
      // ربط العميل
      client_name: '',
      client_id: '',
      // ترقيم الفواتير
      invoice_prefix: '',
      next_invoice_number: 1,
    }
  ]);

  useEffect(() => {
    fetchCompanies();
    fetchClients();
  }, []);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/companies');
      const data = await response.json();
      
      if (data.success) {
        setCompanies(data.companies);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('خطأ في جلب بيانات الشركات');
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await fetch('/api/contacts');
      const data = await response.json();
      
      if (data.success) {
        setClients(data.contacts);
      }
    } catch (err) {
      console.error('Error fetching contacts:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      logo: '',
      email: '',
      phone: '',
      smtp_host: '',
      smtp_port: 587,
      smtp_username: '',
      smtp_password: '',
      from_name: '',
      from_email: '',
    });
    setPaymentMethods([{
      our_bank_name: '',
      our_account_number: '',
      our_account_type: 'iban',
      client_bank_name: '',
      client_account_number: '',
      client_account_type: 'iban',
      client_name: '',
      client_id: '',
      invoice_prefix: '',
      next_invoice_number: 1,
    }]);
  };

  const addPaymentMethod = () => {
    setPaymentMethods([...paymentMethods, {
      our_bank_name: '',
      our_account_number: '',
      our_account_type: 'iban',
      client_bank_name: '',
      client_account_number: '',
      client_account_type: 'iban',
      client_name: '',
      client_id: '',
      invoice_prefix: '',
      next_invoice_number: 1,
    }]);
  };

  const removePaymentMethod = (index: number) => {
    if (paymentMethods.length > 1) {
      setPaymentMethods(paymentMethods.filter((_, i) => i !== index));
    }
  };

  const updatePaymentMethod = (index: number, field: keyof PaymentMethod, value: any) => {
    const updated = [...paymentMethods];
    updated[index] = { ...updated[index], [field]: value };
    
    // Auto-update client name when client is selected
    if (field === 'client_id') {
      const selectedClient = clients.find(c => c.id === value);
      if (selectedClient) {
        updated[index].client_name = selectedClient.name;
      }
    }
    
    setPaymentMethods(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const companyData = {
        ...formData,
        email_config: formData.smtp_host ? {
          smtp_host: formData.smtp_host,
          smtp_port: formData.smtp_port,
          smtp_username: formData.smtp_username,
          smtp_password: formData.smtp_password,
          from_name: formData.from_name,
          from_email: formData.from_email,
        } : undefined,
        payment_methods: paymentMethods.filter(pm => 
          pm.our_bank_name && pm.our_account_number && pm.invoice_prefix
        ),
      };

      const url = editingCompany ? `/api/companies/${editingCompany.id}` : '/api/companies';
      const method = editingCompany ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(companyData),
      });

      const result = await response.json();

      if (result.success) {
        await fetchCompanies();
        setIsDialogOpen(false);
        setEditingCompany(null);
        resetForm();
        setError('');
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('خطأ في حفظ بيانات الشركة');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (company: Company) => {
    setEditingCompany(company);
    setFormData({
      name: company.name,
      address: company.address,
      logo: company.logo || '',
      email: company.email,
      phone: company.phone,
      smtp_host: company.email_config?.smtp_host || '',
      smtp_port: company.email_config?.smtp_port || 587,
      smtp_username: company.email_config?.smtp_username || '',
      smtp_password: company.email_config?.smtp_password || '',
      from_name: company.email_config?.from_name || '',
      from_email: company.email_config?.from_email || '',
    });
    setPaymentMethods(company.payment_methods.length > 0 ? company.payment_methods : [{
      our_bank_name: '',
      our_account_number: '',
      our_account_type: 'iban',
      client_bank_name: '',
      client_account_number: '',
      client_account_type: 'iban',
      client_name: '',
      client_id: '',
      invoice_prefix: '',
      next_invoice_number: 1,
    }]);
    setIsDialogOpen(true);
  };

  const handleDelete = async (companyId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه الشركة؟')) return;

    try {
      const response = await fetch(`/api/companies/${companyId}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (result.success) {
        await fetchCompanies();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('خطأ في حذف الشركة');
    }
  };

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalStats = {
    total_companies: companies.length,
    active_companies: companies.filter(c => c.status === 'active').length,
    total_payment_methods: companies.reduce((sum, c) => sum + c.payment_methods.length, 0),
    total_clients_connected: new Set(
      companies.flatMap(c => c.payment_methods.map(pm => pm.client_id).filter(Boolean))
    ).size,
  };

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">إدارة شركاتنا</h1>
          <p className="text-muted-foreground">
            إدارة معلومات الشركات وطرق الدفع والفواتير
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2" onClick={() => {
              resetForm();
              setEditingCompany(null);
            }}>
              <Plus className="h-4 w-4" />
              إضافة شركة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingCompany ? 'تعديل بيانات الشركة' : 'إضافة شركة جديدة'}
              </DialogTitle>
              <DialogDescription>
                أدخل معلومات الشركة وطرق الدفع المرتبطة بها
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Company Information */}
              <Card>
                <CardHeader>
                  <CardTitle>المعلومات الأساسية</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">اسم الشركة *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({...prev, name: e.target.value}))}
                        placeholder="اسم الشركة"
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
                        placeholder="info@company.com"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">رقم الهاتف</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({...prev, phone: e.target.value}))}
                        placeholder="+966 11 234 5678"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="logo">شعار الشركة (رابط)</Label>
                      <Input
                        id="logo"
                        value={formData.logo}
                        onChange={(e) => setFormData(prev => ({...prev, logo: e.target.value}))}
                        placeholder="https://example.com/logo.png"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">عنوان الشركة *</Label>
                    <Textarea
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData(prev => ({...prev, address: e.target.value}))}
                      placeholder="العنوان الكامل للشركة"
                      rows={2}
                      required
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Email Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    إعدادات الإيميل المخصص
                  </CardTitle>
                  <CardDescription>
                    إعداد SMTP لإرسال الفواتير من إيميل الشركة مباشرة
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="smtp_host">خادم SMTP *</Label>
                      <Input
                        id="smtp_host"
                        value={formData.smtp_host}
                        onChange={(e) => setFormData(prev => ({...prev, smtp_host: e.target.value}))}
                        placeholder="smtp.gmail.com"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="smtp_port">منفذ SMTP</Label>
                      <Input
                        id="smtp_port"
                        type="number"
                        value={formData.smtp_port}
                        onChange={(e) => setFormData(prev => ({...prev, smtp_port: parseInt(e.target.value) || 587}))}
                        placeholder="587"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="smtp_username">اسم المستخدم *</Label>
                      <Input
                        id="smtp_username"
                        value={formData.smtp_username}
                        onChange={(e) => setFormData(prev => ({...prev, smtp_username: e.target.value}))}
                        placeholder="info@company.com"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="smtp_password">كلمة المرور *</Label>
                      <Input
                        id="smtp_password"
                        type="password"
                        value={formData.smtp_password}
                        onChange={(e) => setFormData(prev => ({...prev, smtp_password: e.target.value}))}
                        placeholder="كلمة مرور التطبيق"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="from_name">اسم المرسل</Label>
                      <Input
                        id="from_name"
                        value={formData.from_name}
                        onChange={(e) => setFormData(prev => ({...prev, from_name: e.target.value}))}
                        placeholder="شركة النور"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="from_email">إيميل المرسل</Label>
                      <Input
                        id="from_email"
                        type="email"
                        value={formData.from_email}
                        onChange={(e) => setFormData(prev => ({...prev, from_email: e.target.value}))}
                        placeholder="noreply@company.com"
                      />
                    </div>
                  </div>

                  {formData.smtp_host && (
                    <div className="p-3 bg-green-50 rounded-lg">
                      <p className="text-sm text-green-700">
                        ✅ إعدادات SMTP جاهزة - سيتم إرسال الفواتير من: {formData.from_email || formData.smtp_username}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Payment Methods */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    طرق الدفع
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addPaymentMethod}
                      className="flex items-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      إضافة طريقة دفع
                    </Button>
                  </CardTitle>
                  <CardDescription>
                    أضف طرق الدفع المختلفة للشركة مع ربطها بالعملاء
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {paymentMethods.map((method, index) => (
                    <div key={index} className="border rounded-lg p-4 space-y-4 relative">
                      {paymentMethods.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removePaymentMethod(index)}
                          className="absolute top-2 left-2 text-red-600 hover:text-red-700"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                      
                      <h4 className="font-medium">طريقة الدفع {index + 1}</h4>
                      
                      {/* بيانات البنك الخاص بشركتنا */}
                      <div className="border-t pt-4">
                        <h5 className="font-medium text-blue-700 mb-3">🏦 بيانات البنك الخاص بشركتنا</h5>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label>اسم البنك *</Label>
                            <Input
                              value={method.our_bank_name}
                              onChange={(e) => updatePaymentMethod(index, 'our_bank_name', e.target.value)}
                              placeholder="البنك الأهلي السعودي"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <Label>نوع الحساب</Label>
                            <Select 
                              value={method.our_account_type}
                              onValueChange={(value: 'iban' | 'swift' | 'bic') => 
                                updatePaymentMethod(index, 'our_account_type', value)
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="iban">IBAN</SelectItem>
                                <SelectItem value="swift">SWIFT</SelectItem>
                                <SelectItem value="bic">BIC</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label>رقم الحساب *</Label>
                            <Input
                              value={method.our_account_number}
                              onChange={(e) => updatePaymentMethod(index, 'our_account_number', e.target.value)}
                              placeholder="SA0380000000608010167519"
                              required
                            />
                          </div>
                        </div>
                      </div>

                      {/* بيانات البنك الخاص بالعميل */}
                      <div className="border-t pt-4">
                        <h5 className="font-medium text-green-700 mb-3">🏢 بيانات البنك الخاص بالعميل</h5>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div className="space-y-2">
                            <Label>العميل المرتبط *</Label>
                            <Select 
                              value={method.client_id}
                              onValueChange={(value) => updatePaymentMethod(index, 'client_id', value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="اختر العميل" />
                              </SelectTrigger>
                              <SelectContent>
                                {clients.map((client) => (
                                  <SelectItem key={client.id} value={client.id}>
                                    {client.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label>اسم البنك</Label>
                            <Input
                              value={method.client_bank_name}
                              onChange={(e) => updatePaymentMethod(index, 'client_bank_name', e.target.value)}
                              placeholder="بنك الراجحي"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label>نوع الحساب</Label>
                            <Select 
                              value={method.client_account_type}
                              onValueChange={(value: 'iban' | 'swift' | 'bic') => 
                                updatePaymentMethod(index, 'client_account_type', value)
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="iban">IBAN</SelectItem>
                                <SelectItem value="swift">SWIFT</SelectItem>
                                <SelectItem value="bic">BIC</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label>رقم الحساب</Label>
                            <Input
                              value={method.client_account_number}
                              onChange={(e) => updatePaymentMethod(index, 'client_account_number', e.target.value)}
                              placeholder="SA1234567890123456789"
                            />
                          </div>
                        </div>
                      </div>

                      {/* إعدادات الفواتير */}
                      <div className="border-t pt-4">
                        <h5 className="font-medium text-purple-700 mb-3">📋 إعدادات الفواتير</h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>بادئة الفاتورة *</Label>
                            <Input
                              value={method.invoice_prefix}
                              onChange={(e) => updatePaymentMethod(index, 'invoice_prefix', e.target.value)}
                              placeholder="AL-NL"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <Label>رقم الفاتورة التالي</Label>
                            <Input
                              type="number"
                              min="1"
                              value={method.next_invoice_number}
                              onChange={(e) => updatePaymentMethod(index, 'next_invoice_number', parseInt(e.target.value) || 1)}
                              placeholder="1001"
                            />
                          </div>
                        </div>
                      </div>

                      {method.client_name && (
                        <div className="p-3 bg-blue-50 rounded-lg">
                          <p className="text-sm text-blue-700">
                            <strong>العميل:</strong> {method.client_name}
                          </p>
                          <p className="text-sm text-blue-600">
                            الفاتورة التالية: {method.invoice_prefix}{String(method.next_invoice_number).padStart(4, '0')}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>

              {error && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-700">{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setIsDialogOpen(false);
                    setEditingCompany(null);
                    resetForm();
                  }}
                >
                  إلغاء
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'جاري الحفظ...' : (editingCompany ? 'تحديث الشركة' : 'إضافة الشركة')}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الشركات</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStats.total_companies}</div>
            <p className="text-xs text-muted-foreground">
              {totalStats.active_companies} نشطة
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">طرق الدفع</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStats.total_payment_methods}</div>
            <p className="text-xs text-muted-foreground">
              إجمالي الحسابات البنكية
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">العملاء المرتبطين</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStats.total_clients_connected}</div>
            <p className="text-xs text-muted-foreground">
              عملاء مرتبطين بالحسابات
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الإيميلات المهيأة</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {companies.filter(c => c.email_config?.smtp_host).length}
            </div>
            <p className="text-xs text-muted-foreground">
              شركات بإعدادات SMTP
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الشركات</CardTitle>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="البحث في الشركات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>اسم الشركة</TableHead>
                  <TableHead>البريد الإلكتروني</TableHead>
                  <TableHead>الهاتف</TableHead>
                  <TableHead>طرق الدفع</TableHead>
                  <TableHead>إعدادات SMTP</TableHead>
                  <TableHead>العملاء المرتبطين</TableHead>
                  <TableHead>تاريخ الإنشاء</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCompanies.map((company) => (
                  <TableRow key={company.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {company.logo && (
                          <img 
                            src={company.logo} 
                            alt={company.name} 
                            className="w-8 h-8 rounded object-cover"
                          />
                        )}
                        <div>
                          <div className="font-medium">{company.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {company.address.length > 30 
                              ? `${company.address.substring(0, 30)}...` 
                              : company.address}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        {company.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        {company.phone || 'غير محدد'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                        <Badge variant="secondary">
                          {company.payment_methods.length} حساب
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      {company.email_config?.smtp_host ? (
                        <Badge variant="default" className="bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          مهيأ
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          <X className="h-3 w-3 mr-1" />
                          غير مهيأ
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {company.payment_methods
                          .filter(pm => pm.client_name)
                          .slice(0, 2)
                          .map((pm, index) => (
                            <div key={index} className="text-xs text-muted-foreground">
                              {pm.client_name}
                            </div>
                          ))
                        }
                        {company.payment_methods.filter(pm => pm.client_name).length > 2 && (
                          <div className="text-xs text-muted-foreground">
                            +{company.payment_methods.filter(pm => pm.client_name).length - 2} أخرى
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        {new Date(company.created_at).toLocaleDateString('ar-SA')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(company)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(company.id)}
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

          {filteredCompanies.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              لا توجد نتائج مطابقة لبحثك
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}