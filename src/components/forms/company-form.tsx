'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { 
  Building2, 
  Mail, 
  Image,
  Plus,
  Trash2,
  CreditCard,
  Eye,
  EyeOff
} from 'lucide-react';
import type { Company } from '@/types';

const companySchema = z.object({
  name: z.string().min(1, 'اسم الشركة مطلوب'),
  address: z.string().min(1, 'عنوان الشركة مطلوب'),
  emailInfo: z.string().email('بريد إلكتروني غير صحيح').optional().or(z.literal('')),
  logo: z.string().optional(),
});

const emailConfigSchema = z.object({
  host: z.string().min(1, 'خادم SMTP مطلوب'),
  port: z.number().min(1, 'منفذ SMTP مطلوب').max(65535),
  user: z.string().min(1, 'اسم المستخدم مطلوب'),
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
});

interface CompanyFormProps {
  company?: Company | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function CompanyForm({ company, onClose, onSuccess }: CompanyFormProps) {
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailConfig, setEmailConfig] = useState({
    host: '',
    port: 587,
    user: '',
    password: '',
  });
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);

  const { toast } = useToast();

  const form = useForm<z.infer<typeof companySchema>>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: company?.name || '',
      address: company?.address || '',
      emailInfo: company?.emailInfo || '',
      logo: company?.logo || '',
    },
  });

  useEffect(() => {
    if (company) {
      form.reset({
        name: company.name,
        address: company.address,
        emailInfo: company.emailInfo || '',
        logo: company.logo || '',
      });
      
      setLogoPreview(company.logo || '');
      
      if (company.emailConfig) {
        setEmailConfig(company.emailConfig);
      }
      
      if (company.paymentMethods) {
        setPaymentMethods(company.paymentMethods);
      }
    }
  }, [company, form]);

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const url = company ? `/api/companies/${company.id}` : '/api/companies';
      const method = company ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          ...data,
          emailConfig: emailConfig.host ? emailConfig : null,
          paymentMethods,
        }),
      });
      
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: () => {
      toast({
        title: company ? 'تم تحديث الشركة' : 'تم إضافة الشركة',
        description: company ? 'تم تحديث بيانات الشركة بنجاح' : 'تم إضافة الشركة الجديدة بنجاح',
        variant: 'success',
      });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ في الحفظ',
        description: error.message,
        variant: 'error',
      });
    },
  });

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setLogoPreview(result);
        form.setValue('logo', result);
      };
      reader.readAsDataURL(file);
    }
  };

  const addPaymentMethod = () => {
    setPaymentMethods([...paymentMethods, {
      id: Date.now().toString(),
      bankName: '',
      ourIban: '',
      clientId: '',
      clientBankName: '',
      clientAccountNumber: '',
      accountType: 'iban',
      invoicePrefix: '',
      lastInvoiceNumber: 0,
    }]);
  };

  const removePaymentMethod = (index: number) => {
    setPaymentMethods(paymentMethods.filter((_, i) => i !== index));
  };

  const updatePaymentMethod = (index: number, field: string, value: any) => {
    const updated = [...paymentMethods];
    updated[index] = { ...updated[index], [field]: value };
    setPaymentMethods(updated);
  };

  const onSubmit = (data: z.infer<typeof companySchema>) => {
    saveMutation.mutate(data);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            {company ? 'تعديل الشركة' : 'إضافة شركة جديدة'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Tabs defaultValue="basic" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">البيانات الأساسية</TabsTrigger>
              <TabsTrigger value="email">إعدادات البريد</TabsTrigger>
              <TabsTrigger value="payment">طرق الدفع</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">البيانات الأساسية</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">اسم الشركة *</Label>
                      <Input
                        id="name"
                        {...form.register('name')}
                        placeholder="أدخل اسم الشركة"
                      />
                      {form.formState.errors.name && (
                        <p className="text-sm text-red-600">
                          {form.formState.errors.name.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="emailInfo">بريد الشركة</Label>
                      <Input
                        id="emailInfo"
                        type="email"
                        {...form.register('emailInfo')}
                        placeholder="company@example.com"
                      />
                      {form.formState.errors.emailInfo && (
                        <p className="text-sm text-red-600">
                          {form.formState.errors.emailInfo.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">عنوان الشركة *</Label>
                    <Textarea
                      id="address"
                      {...form.register('address')}
                      placeholder="أدخل عنوان الشركة"
                      rows={3}
                    />
                    {form.formState.errors.address && (
                      <p className="text-sm text-red-600">
                        {form.formState.errors.address.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="logo">شعار الشركة</Label>
                    <div className="flex items-center gap-4">
                      {logoPreview && (
                        <img
                          src={logoPreview}
                          alt="شعار الشركة"
                          className="h-16 w-16 object-cover rounded border"
                        />
                      )}
                      <div className="flex-1">
                        <Input
                          id="logo"
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="cursor-pointer"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          يُفضل أن يكون الشعار بصيغة PNG أو JPG
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="email" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    إعدادات SMTP
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="host">خادم SMTP</Label>
                      <Input
                        id="host"
                        value={emailConfig.host}
                        onChange={(e) => setEmailConfig({...emailConfig, host: e.target.value})}
                        placeholder="smtp.gmail.com"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="port">المنفذ</Label>
                      <Input
                        id="port"
                        type="number"
                        value={emailConfig.port}
                        onChange={(e) => setEmailConfig({...emailConfig, port: parseInt(e.target.value) || 587})}
                        placeholder="587"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="user">اسم المستخدم</Label>
                      <Input
                        id="user"
                        value={emailConfig.user}
                        onChange={(e) => setEmailConfig({...emailConfig, user: e.target.value})}
                        placeholder="your-email@gmail.com"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password">كلمة المرور</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          value={emailConfig.password}
                          onChange={(e) => setEmailConfig({...emailConfig, password: e.target.value})}
                          placeholder="كلمة مرور البريد الإلكتروني"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute left-3 top-1/2 transform -translate-y-1/2"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="payment" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    طرق الدفع والحسابات المصرفية
                  </CardTitle>
                  <Button type="button" onClick={addPaymentMethod} size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    إضافة طريقة دفع
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {paymentMethods.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <CreditCard className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>لا توجد طرق دفع مُضافة</p>
                      <Button type="button" onClick={addPaymentMethod} className="mt-2">
                        <Plus className="h-4 w-4 mr-2" />
                        إضافة أول طريقة دفع
                      </Button>
                    </div>
                  ) : (
                    paymentMethods.map((method, index) => (
                      <Card key={index} className="border">
                        <CardContent className="p-4 space-y-3">
                          <div className="flex justify-between items-center">
                            <Badge variant="outline">طريقة دفع {index + 1}</Badge>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removePaymentMethod(index)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <Label>اسم البنك</Label>
                              <Input
                                value={method.bankName}
                                onChange={(e) => updatePaymentMethod(index, 'bankName', e.target.value)}
                                placeholder="اسم البنك"
                              />
                            </div>
                            <div>
                              <Label>رقم IBAN الخاص بنا</Label>
                              <Input
                                value={method.ourIban}
                                onChange={(e) => updatePaymentMethod(index, 'ourIban', e.target.value)}
                                placeholder="NL00 XXXX 0000 0000 00"
                              />
                            </div>
                            <div>
                              <Label>بادئة رقم الفاتورة</Label>
                              <Input
                                value={method.invoicePrefix}
                                onChange={(e) => updatePaymentMethod(index, 'invoicePrefix', e.target.value)}
                                placeholder="INV"
                              />
                            </div>
                            <div>
                              <Label>آخر رقم فاتورة</Label>
                              <Input
                                type="number"
                                value={method.lastInvoiceNumber}
                                onChange={(e) => updatePaymentMethod(index, 'lastInvoiceNumber', parseInt(e.target.value) || 0)}
                                placeholder="0"
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <Separator />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              )}
              {company ? 'تحديث' : 'إضافة'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}