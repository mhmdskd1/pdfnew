'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { 
  Building2, 
  Users,
  CreditCard,
  Calculator,
  Mail,
  Calendar,
  Percent,
  DollarSign,
  FileText,
  UserCheck
} from 'lucide-react';
import type { Company, Client, Intermediary } from '@/types';

const invoiceSchema = z.object({
  companyId: z.string().min(1, 'يجب اختيار الشركة'),
  clientId: z.string().min(1, 'يجب اختيار العميل'),
  intermediaryId: z.string().optional(),
  paymentMethodId: z.string().min(1, 'يجب اختيار طريقة الدفع'),
  templateId: z.number().min(1).max(8),
  
  invoiceAmount: z.number().min(0.01, 'مبلغ الفاتورة مطلوب'),
  vatRate: z.number().min(-1).max(100),
  description: z.string().min(1, 'وصف الفاتورة مطلوب'),
  
  commissionType: z.enum(['لنا', 'له']),
  ourPercentage: z.number().min(0).max(100).optional(),
  theirPercentage: z.number().min(0).max(100).optional(),
  
  notes: z.string().optional(),
  dueDate: z.string().optional(),
  sendEmail: z.boolean().default(false),
  emailMessage: z.string().optional(),
});

interface InvoiceFormProps {
  invoiceData: any;
  onChange: (data: any) => void;
  companies: Company[];
  clients: Client[];
  intermediaries: Intermediary[];
}

export function InvoiceForm({ invoiceData, onChange, companies, clients, intermediaries }: InvoiceFormProps) {
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [calculations, setCalculations] = useState({
    vatAmount: 0,
    totalAmount: 0,
    ourProfit: 0,
    theirAmount: 0,
  });

  const form = useForm<z.infer<typeof invoiceSchema>>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      templateId: 1,
      vatRate: 21,
      commissionType: 'لنا',
      sendEmail: false,
      ...invoiceData,
    },
  });

  const watchedValues = form.watch();

  // حساب VAT والمبلغ الإجمالي
  useEffect(() => {
    const amount = watchedValues.invoiceAmount || 0;
    const vatRate = watchedValues.vatRate || 0;
    
    let vatAmount = 0;
    if (vatRate === -1) {
      // VAT Verlicht (معدل مخفض)
      vatAmount = amount * 0.09;
    } else if (vatRate > 0) {
      vatAmount = amount * (vatRate / 100);
    }
    
    const totalAmount = amount + vatAmount;
    
    // حساب العمولة
    let ourProfit = 0;
    let theirAmount = 0;
    
    if (watchedValues.commissionType === 'لنا' && watchedValues.ourPercentage) {
      ourProfit = amount * (watchedValues.ourPercentage / 100);
      theirAmount = amount - ourProfit;
    } else if (watchedValues.commissionType === 'له' && watchedValues.theirPercentage) {
      theirAmount = amount * (watchedValues.theirPercentage / 100);
      ourProfit = amount - theirAmount;
    }
    
    const newCalculations = {
      vatAmount,
      totalAmount,
      ourProfit,
      theirAmount,
    };
    
    setCalculations(newCalculations);
    
    // تحديث البيانات الخارجية
    onChange({
      ...watchedValues,
      ...newCalculations,
    });
  }, [
    watchedValues.invoiceAmount,
    watchedValues.vatRate,
    watchedValues.commissionType,
    watchedValues.ourPercentage,
    watchedValues.theirPercentage,
  ]);

  // تحديث الشركة المختارة
  useEffect(() => {
    if (watchedValues.companyId) {
      const company = companies.find(c => c.id === watchedValues.companyId);
      setSelectedCompany(company || null);
    }
  }, [watchedValues.companyId, companies]);

  // تحديث العميل المختار
  useEffect(() => {
    if (watchedValues.clientId) {
      const client = clients.find(c => c.id === watchedValues.clientId);
      setSelectedClient(client || null);
    }
  }, [watchedValues.clientId, clients]);

  const vatOptions = [
    { value: 21, label: '21% - معدل عادي' },
    { value: 9, label: '9% - معدل مخفض' },
    { value: 0, label: '0% - بدون ضريبة' },
    { value: -1, label: 'VAT Verlicht - معدل خاص' },
  ];

  const templateOptions = [
    { value: 1, label: 'القالب الأول - كلاسيكي' },
    { value: 2, label: 'القالب الثاني - مودرن' },
    { value: 3, label: 'القالب الثالث - بسيط' },
    { value: 4, label: 'القالب الرابع - احترافي' },
    { value: 5, label: 'القالب الخامس - ملون' },
    { value: 6, label: 'القالب السادس - مفصل' },
    { value: 7, label: 'القالب السابع - مختصر' },
    { value: 8, label: 'القالب الثامن - مخصص' },
  ];

  return (
    <form className="space-y-6">
      <Tabs defaultValue="basic" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="basic">البيانات الأساسية</TabsTrigger>
          <TabsTrigger value="amounts">المبالغ والحسابات</TabsTrigger>
          <TabsTrigger value="commission">العمولة</TabsTrigger>
          <TabsTrigger value="settings">الإعدادات</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4">
          {/* اختيار الشركة */}
          <div className="space-y-2">
            <Label>الشركة المُصدرة *</Label>
            <Select
              value={watchedValues.companyId || ''}
              onValueChange={(value) => form.setValue('companyId', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر الشركة" />
              </SelectTrigger>
              <SelectContent>
                {companies.map((company) => (
                  <SelectItem key={company.id} value={company.id}>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      <span>{company.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.companyId && (
              <p className="text-sm text-red-600">{form.formState.errors.companyId.message}</p>
            )}
          </div>

          {/* اختيار العميل */}
          <div className="space-y-2">
            <Label>العميل *</Label>
            <Select
              value={watchedValues.clientId || ''}
              onValueChange={(value) => form.setValue('clientId', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر العميل" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>{client.name}</span>
                      {client.isEuClient && (
                        <Badge variant="secondary" className="text-xs">EU</Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.clientId && (
              <p className="text-sm text-red-600">{form.formState.errors.clientId.message}</p>
            )}
          </div>

          {/* اختيار الوسيط (اختياري) */}
          <div className="space-y-2">
            <Label>الوسيط (اختياري)</Label>
            <Select
              value={watchedValues.intermediaryId || ''}
              onValueChange={(value) => form.setValue('intermediaryId', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر الوسيط" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">بدون وسيط</SelectItem>
                {intermediaries.map((intermediary) => (
                  <SelectItem key={intermediary.id} value={intermediary.id}>
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4" />
                      <span>{intermediary.name}</span>
                      <Badge variant={intermediary.type === 'intermediary' ? 'default' : 'secondary'}>
                        {intermediary.type === 'intermediary' ? 'وسيط' : 'ممول'}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* اختيار طريقة الدفع */}
          {selectedCompany && selectedCompany.paymentMethods && (
            <div className="space-y-2">
              <Label>طريقة الدفع *</Label>
              <Select
                value={watchedValues.paymentMethodId || ''}
                onValueChange={(value) => form.setValue('paymentMethodId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر طريقة الدفع" />
                </SelectTrigger>
                <SelectContent>
                  {selectedCompany.paymentMethods.map((method: any) => (
                    <SelectItem key={method.id} value={method.id}>
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4" />
                        <span>{method.bankName}</span>
                        <Badge variant="outline">{method.invoicePrefix}</Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.paymentMethodId && (
                <p className="text-sm text-red-600">{form.formState.errors.paymentMethodId.message}</p>
              )}
            </div>
          )}

          {/* وصف الفاتورة */}
          <div className="space-y-2">
            <Label>وصف الفاتورة *</Label>
            <Textarea
              {...form.register('description')}
              placeholder="أدخل وصف الخدمة أو المنتج"
              rows={3}
            />
            {form.formState.errors.description && (
              <p className="text-sm text-red-600">{form.formState.errors.description.message}</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="amounts" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* مبلغ الفاتورة */}
            <div className="space-y-2">
              <Label>مبلغ الفاتورة (€) *</Label>
              <div className="relative">
                <DollarSign className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="number"
                  step="0.01"
                  {...form.register('invoiceAmount', { valueAsNumber: true })}
                  placeholder="0.00"
                  className="pr-10"
                />
              </div>
              {form.formState.errors.invoiceAmount && (
                <p className="text-sm text-red-600">{form.formState.errors.invoiceAmount.message}</p>
              )}
            </div>

            {/* معدل VAT */}
            <div className="space-y-2">
              <Label>معدل VAT</Label>
              <Select
                value={watchedValues.vatRate?.toString() || '21'}
                onValueChange={(value) => form.setValue('vatRate', parseFloat(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {vatOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value.toString()}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* ملخص الحسابات */}
          <Card className="bg-gray-50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                ملخص الحسابات
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">مبلغ الفاتورة:</span>
                  <span className="font-medium">€{(watchedValues.invoiceAmount || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">ضريبة VAT:</span>
                  <span className="font-medium">€{calculations.vatAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>المبلغ الإجمالي:</span>
                  <span className="text-green-600">€{calculations.totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="commission" className="space-y-4">
          {/* نوع العمولة */}
          <div className="space-y-2">
            <Label>نوع العمولة</Label>
            <Select
              value={watchedValues.commissionType || 'لنا'}
              onValueChange={(value: 'لنا' | 'له') => form.setValue('commissionType', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="لنا">لنا - نحدد نسبتنا من المبلغ</SelectItem>
                <SelectItem value="له">له - نحدد نسبته من المبلغ</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {watchedValues.commissionType === 'لنا' ? (
            <div className="space-y-2">
              <Label>نسبتنا من المبلغ (%)</Label>
              <div className="relative">
                <Percent className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="number"
                  step="0.01"
                  max="100"
                  {...form.register('ourPercentage', { valueAsNumber: true })}
                  placeholder="0.00"
                  className="pr-10"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <Label>نسبته من المبلغ (%)</Label>
              <div className="relative">
                <Percent className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="number"
                  step="0.01"
                  max="100"
                  {...form.register('theirPercentage', { valueAsNumber: true })}
                  placeholder="0.00"
                  className="pr-10"
                />
              </div>
            </div>
          )}

          {/* ملخص العمولة */}
          {(calculations.ourProfit > 0 || calculations.theirAmount > 0) && (
            <Card className="bg-blue-50">
              <CardContent className="p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">ربحنا:</span>
                    <span className="font-medium text-green-600">€{calculations.ourProfit.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">نصيبهم:</span>
                    <span className="font-medium text-blue-600">€{calculations.theirAmount.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          {/* اختيار القالب */}
          <div className="space-y-2">
            <Label>قالب الفاتورة</Label>
            <Select
              value={watchedValues.templateId?.toString() || '1'}
              onValueChange={(value) => form.setValue('templateId', parseInt(value))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {templateOptions.map((template) => (
                  <SelectItem key={template.value} value={template.value.toString()}>
                    {template.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* تاريخ الاستحقاق */}
          <div className="space-y-2">
            <Label>تاريخ الاستحقاق (اختياري)</Label>
            <div className="relative">
              <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="date"
                {...form.register('dueDate')}
                className="pr-10"
              />
            </div>
          </div>

          {/* ملاحظات */}
          <div className="space-y-2">
            <Label>ملاحظات إضافية</Label>
            <Textarea
              {...form.register('notes')}
              placeholder="ملاحظات أو تعليمات خاصة"
              rows={3}
            />
          </div>

          {/* إعدادات البريد الإلكتروني */}
          <Separator />
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-medium">إرسال الفاتورة بالبريد الإلكتروني</Label>
                <p className="text-sm text-gray-600">إرسال نسخة من الفاتورة للعميل تلقائياً</p>
              </div>
              <Switch
                checked={watchedValues.sendEmail || false}
                onCheckedChange={(checked) => form.setValue('sendEmail', checked)}
              />
            </div>

            {watchedValues.sendEmail && (
              <div className="space-y-2">
                <Label>رسالة البريد الإلكتروني</Label>
                <Textarea
                  {...form.register('emailMessage')}
                  placeholder="رسالة مخصصة لإرفاقها مع الفاتورة"
                  rows={4}
                />
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </form>
  );
}