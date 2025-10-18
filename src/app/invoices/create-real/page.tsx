'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  Plus, 
  Trash2, 
  Download, 
  Mail, 
  Eye, 
  EyeOff, 
  Edit3, 
  Save, 
  FileText,
  Calculator,
  Building2,
  Users,
  UserCheck,
  Palette,
  Settings,
  Send
} from 'lucide-react';
import { DutchInvoiceTemplate, InvoiceTemplateData, dutchInvoiceTemplates } from '@/components/invoice-templates';
import { AdvancedInvoiceEditor, EditableElement } from '@/components/advanced-invoice-editor';
import { RealInvoiceFormData, InvoiceItem, ProfitSharing } from '@/lib/schemas/invoice';
import type { Contact } from '@/lib/schemas/contact';

interface Company {
  id: string;
  name: string;
  address: string;
  logo?: string;
  email?: string;
  phone?: string;
  kvk?: string;
  btw?: string;
  payment_methods: PaymentMethod[];
}

interface PaymentMethod {
  id: string;
  // بيانات البنك الخاص بشركتنا
  our_bank_name: string;
  our_account_number: string;
  our_account_type: 'iban' | 'swift' | 'bic';
  // بيانات البنك الخاص بالعميل
  client_bank_name?: string;
  client_account_number?: string;
  client_account_type?: 'iban' | 'swift' | 'bic';
  // ربط العميل
  client_name?: string;
  client_id?: string;
  // ترقيم الفواتير
  invoice_prefix: string;
  next_invoice_number: number;
}

interface Intermediary {
  id: string;
  name: string;
  type: 'intermediary' | 'financer';
  email?: string;
  currentBalance: number;
}

export default function CreateRealInvoicePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Form state
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [selectedIntermediaryId, setSelectedIntermediaryId] = useState<string>('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<number>(1);
  const [invoiceAmount, setInvoiceAmount] = useState<number>(0);
  const [vatRate, setVatRate] = useState<21 | 9 | 0 | -1>(21);
  const [description, setDescription] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [ourPercentage, setOurPercentage] = useState<number>(50);
  const [theirPercentage, setTheirPercentage] = useState<number>(50);

  // UI state
  const [showPreview, setShowPreview] = useState(true);
  const [isEditorMode, setIsEditorMode] = useState(false);
  const [editableElements, setEditableElements] = useState<EditableElement[]>([]);
  const [sendEmailDialogOpen, setSendEmailDialogOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');

  // Items state
  const [items, setItems] = useState<InvoiceItem[]>([{
    id: '1',
    description: '',
    quantity: 1,
    unitPrice: 0,
    vatRate: 21,
    total: 0,
  }]);

  // Data queries
  const { data: companies, isLoading: isLoadingCompanies } = useQuery<{ companies: Company[] }>({
    queryKey: ['/api/companies'],
    queryFn: () => apiRequest('GET', '/api/companies'),
  });

  const { data: contacts, isLoading: isLoadingContacts } = useQuery<Contact[]>({
    queryKey: ['/api/contacts'],
    queryFn: () => apiRequest('GET', '/api/contacts'),
  });

  const { data: intermediaries, isLoading: isLoadingIntermediaries } = useQuery<{ data: Intermediary[] }>({
    queryKey: ['/api/intermediaries'],
    queryFn: () => apiRequest('GET', '/api/intermediaries'),
  });

  // Mutations
  const createInvoiceMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/invoices/real', data),
    onSuccess: (response) => {
      toast({
        title: 'تم إنشاء الفاتورة بنجاح',
        description: `رقم الفاتورة: ${response.invoice.invoiceNumber}`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/invoices/real'] });
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ في إنشاء الفاتورة',
        description: error.message || 'حدث خطأ غير متوقع',
        variant: 'destructive',
      });
    },
  });

  const sendEmailMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/invoices/send-email', data),
    onSuccess: () => {
      toast({
        title: 'تم إرسال الفاتورة بنجاح',
        description: 'تم إرسال الفاتورة عبر البريد الإلكتروني',
      });
      setSendEmailDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ في إرسال الفاتورة',
        description: error.message || 'حدث خطأ في إرسال البريد الإلكتروني',
        variant: 'destructive',
      });
    },
  });

  // Selected data
  const selectedCompany = companies?.companies.find(c => c.id === selectedCompanyId);
  const selectedClient = contacts?.find(c => c.id === selectedClientId);
  const selectedIntermediary = intermediaries?.data.find(i => i.id === selectedIntermediaryId);

  // Auto-select payment method based on client
  const selectedPaymentMethod = selectedCompany?.payment_methods.find(pm => pm.client_id === selectedClientId);

  // Calculations
  const calculations = useMemo(() => {
    const subtotal = invoiceAmount;
    let vatAmount = 0;
    
    if (vatRate === -1) {
      // فيرلخت - لا توجد ضريبة
      vatAmount = 0;
    } else if (vatRate === 0) {
      // بدون ضرائب
      vatAmount = 0;
    } else {
      // حساب الضريبة العادي
      vatAmount = (subtotal * vatRate) / 100;
    }

    const totalAmount = subtotal + vatAmount;

    // Profit sharing calculations
    let ourProfit = 0;
    let theirAmount = 0;

    if (vatRate === -1) {
      // فيرلخت - نسبتنا من الإجمالي
      ourProfit = (totalAmount * ourPercentage) / 100;
      theirAmount = totalAmount - ourProfit;
    } else if (vatRate === 0) {
      // بدون ضرائب - كل المبلغ للوسيط
      ourProfit = 0;
      theirAmount = totalAmount;
    } else {
      // الضريبة العادية - حساب النسب من القيمة المضافة
      const availableForSharing = vatAmount;
      const totalPercentage = ourPercentage + theirPercentage;
      if (totalPercentage > 0) {
        ourProfit = (availableForSharing * ourPercentage) / totalPercentage;
        theirAmount = (availableForSharing * theirPercentage) / totalPercentage;
      }
    }

    return {
      subtotal,
      vatAmount,
      totalAmount,
      ourProfit,
      theirAmount,
    };
  }, [invoiceAmount, vatRate, ourPercentage, theirPercentage]);

  // Items calculations
  const itemsTotal = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const vatAmount = items.reduce((sum, item) => {
      const itemSubtotal = item.quantity * item.unitPrice;
      return sum + (itemSubtotal * item.vatRate / 100);
    }, 0);
    return { subtotal, vatAmount, total: subtotal + vatAmount };
  }, [items]);

  // Generate invoice data for preview
  const invoiceData: InvoiceTemplateData | null = useMemo(() => {
    if (!selectedCompany || !selectedClient) return null;

    return {
      invoiceNumber: `${selectedPaymentMethod?.invoice_prefix || 'INV'}-${(selectedPaymentMethod?.next_invoice_number || 1).toString().padStart(4, '0')}`,
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
      company: {
        name: selectedCompany.name,
        address: selectedCompany.address,
        email: selectedCompany.email || '',
        phone: selectedCompany.phone,
        kvk: selectedCompany.kvk,
        btw: selectedCompany.btw,
        logo: selectedCompany.logo,
      },
      client: {
        name: selectedClient.name,
        address: selectedClient.address,
        email: selectedClient.email,
        phone: selectedClient.phone,
        kvk: selectedClient.kvkNumber,
        btw: selectedClient.btwNumber,
      },
      items: items.length > 0 && items[0].description ? items.map(item => ({
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        vatRate: item.vatRate,
        total: item.quantity * item.unitPrice * (1 + item.vatRate / 100),
      })) : [{
        description: description || 'خدمات مهنية',
        quantity: 1,
        unitPrice: invoiceAmount,
        vatRate: vatRate === -1 ? 0 : vatRate,
        total: calculations.totalAmount,
      }],
      totals: {
        subtotal: calculations.subtotal,
        vatAmount: calculations.vatAmount,
        total: calculations.totalAmount,
      },
      paymentInfo: {
        iban: selectedPaymentMethod?.our_account_number || '',
        bank: selectedPaymentMethod?.our_bank_name,
      },
      vatRate: vatRate,
      notes,
    };
  }, [selectedCompany, selectedClient, selectedPaymentMethod, items, description, invoiceAmount, vatRate, calculations, notes]);

  // Item management
  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      description: '',
      quantity: 1,
      unitPrice: 0,
      vatRate: 21,
      total: 0,
    };
    setItems([...items, newItem]);
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
        if (field === 'quantity' || field === 'unitPrice' || field === 'vatRate') {
          updatedItem.total = updatedItem.quantity * updatedItem.unitPrice * (1 + updatedItem.vatRate / 100);
        }
        return updatedItem;
      }
      return item;
    }));
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  // Form submission with auto-increment invoice numbers
  const handleSubmit = async () => {
    if (!selectedCompanyId || !selectedClientId) {
      toast({
        title: 'بيانات ناقصة',
        description: 'يجب اختيار الشركة والعميل',
        variant: 'destructive',
      });
      return;
    }

    // Auto-increment invoice number before creating the invoice
    if (selectedPaymentMethod?.id) {
      try {
        await fetch('/api/companies?action=increment-invoice', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            companyId: selectedCompanyId,
            paymentMethodId: selectedPaymentMethod.id,
          }),
        });
      } catch (error) {
        console.error('Error incrementing invoice number:', error);
      }
    }

    const formData = {
      companyId: selectedCompanyId,
      clientId: selectedClientId,
      intermediaryId: selectedIntermediaryId || undefined,
      paymentMethodId: selectedPaymentMethod?.id,
      templateId: selectedTemplateId,
      invoiceAmount: items.length > 0 && items[0].description ? itemsTotal.subtotal : invoiceAmount,
      vatRate,
      description: description || items.map(item => item.description).join(', '),
      ourPercentage,
      theirPercentage,
      notes,
      items: items.filter(item => item.description),
    };

    createInvoiceMutation.mutate(formData);
  };

  // Email handling
  const handleSendEmail = async () => {
    if (!selectedClient?.email) {
      toast({
        title: 'لا يوجد بريد إلكتروني',
        description: 'العميل المختار لا يحتوي على بريد إلكتروني',
        variant: 'destructive',
      });
      return;
    }

    const emailData = {
      invoiceId: 'temp-id', // In real app, use actual invoice ID
      recipientEmail: selectedClient.email,
      subject: emailSubject,
      message: emailMessage,
      attachPdf: true,
    };

    sendEmailMutation.mutate(emailData);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">إنشاء فواتير حقيقية</h1>
          <p className="text-muted-foreground mt-1">إنشاء فواتير احترافية بتصاميم هولندية متنوعة</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? <EyeOff className="h-4 w-4 ml-2" /> : <Eye className="h-4 w-4 ml-2" />}
            {showPreview ? 'إخفاء المعاينة' : 'عرض المعاينة'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form Section */}
        <div className="space-y-6">
          {/* Company Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                اختيار الشركة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>الشركة</Label>
                  <Select value={selectedCompanyId} onValueChange={setSelectedCompanyId}>
                    <SelectTrigger>
                      <SelectValue placeholder={isLoadingCompanies ? 'جاري التحميل...' : 'اختر الشركة'} />
                    </SelectTrigger>
                    <SelectContent>
                      {companies?.companies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {selectedCompany && (
                  <div className="p-4 bg-muted rounded-md space-y-1">
                    <p className="font-semibold">{selectedCompany.name}</p>
                    <p className="text-sm text-muted-foreground">{selectedCompany.address}</p>
                    {selectedCompany.email && (
                      <p className="text-sm text-muted-foreground">📧 {selectedCompany.email}</p>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Client Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                اختيار العميل
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>العميل</Label>
                  <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                    <SelectTrigger>
                      <SelectValue placeholder={isLoadingContacts ? 'جاري التحميل...' : 'اختر العميل'} />
                    </SelectTrigger>
                    <SelectContent>
                      {contacts?.map((contact) => (
                        <SelectItem key={contact.id} value={contact.id}>
                          {contact.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {selectedClient && (
                  <div className="p-4 bg-muted rounded-md space-y-1">
                    <p className="font-semibold">{selectedClient.name}</p>
                    <p className="text-sm text-muted-foreground">{selectedClient.address}</p>
                    {selectedClient.btwNumber && (
                      <p className="text-sm text-muted-foreground">BTW: {selectedClient.btwNumber}</p>
                    )}
                  </div>
                )}
                {selectedPaymentMethod && (
                  <Alert>
                    <AlertDescription>
                      <div className="space-y-2">
                        <div>
                          <strong>طريقة الدفع التلقائية:</strong>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div className="bg-blue-50 p-2 rounded">
                            <p className="font-medium text-blue-800">🏦 بنك شركتنا:</p>
                            <p>{selectedPaymentMethod.our_bank_name}</p>
                            <p className="font-mono">{selectedPaymentMethod.our_account_number}</p>
                          </div>
                          {selectedPaymentMethod.client_bank_name && (
                            <div className="bg-green-50 p-2 rounded">
                              <p className="font-medium text-green-800">🏛️ بنك العميل:</p>
                              <p>{selectedPaymentMethod.client_bank_name}</p>
                              <p className="font-mono">{selectedPaymentMethod.client_account_number}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Intermediary Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                اختيار الوسيط/الممول (اختياري)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>الوسيط/الممول</Label>
                  <Select value={selectedIntermediaryId} onValueChange={setSelectedIntermediaryId}>
                    <SelectTrigger>
                      <SelectValue placeholder={isLoadingIntermediaries ? 'جاري التحميل...' : 'اختر الوسيط (اختياري)'} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">بدون وسيط</SelectItem>
                      {intermediaries?.data.map((intermediary) => (
                        <SelectItem key={intermediary.id} value={intermediary.id}>
                          {intermediary.name} ({intermediary.type === 'intermediary' ? 'وسيط' : 'ممول'})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {selectedIntermediary && (
                  <div className="p-4 bg-muted rounded-md space-y-2">
                    <p className="font-semibold">{selectedIntermediary.name}</p>
                    <Badge variant={selectedIntermediary.type === 'intermediary' ? 'default' : 'secondary'}>
                      {selectedIntermediary.type === 'intermediary' ? 'وسيط' : 'ممول'}
                    </Badge>
                    <p className="text-sm text-muted-foreground">
                      الرصيد الحالي: €{selectedIntermediary.currentBalance.toLocaleString()}
                    </p>

                    {/* Profit Sharing */}
                    <div className="space-y-4 mt-4">
                      <h4 className="font-medium">توزيع الأرباح:</h4>
                      
                      {vatRate === -1 && (
                        <div className="space-y-2">
                          <Label>نسبتنا من الإجمالي (%)</Label>
                          <Slider
                            value={[ourPercentage]}
                            onValueChange={([value]) => {
                              setOurPercentage(value);
                              setTheirPercentage(100 - value);
                            }}
                            min={0}
                            max={100}
                            step={1}
                          />
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>نسبتنا: {ourPercentage}%</div>
                            <div>نسبتهم: {theirPercentage}%</div>
                          </div>
                        </div>
                      )}

                      {vatRate !== -1 && vatRate !== 0 && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-2">
                              <Label>نسبتنا</Label>
                              <Input
                                type="number"
                                value={ourPercentage}
                                onChange={(e) => setOurPercentage(Number(e.target.value))}
                                min={0}
                                max={100}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>نسبتهم</Label>
                              <Input
                                type="number"
                                value={theirPercentage}
                                onChange={(e) => setTheirPercentage(Number(e.target.value))}
                                min={0}
                                max={100}
                              />
                            </div>
                          </div>
                          <Alert>
                            <AlertDescription>
                              ملاحظة: توزيع الأرباح يتم على القيمة المضافة فقط (€{calculations.vatAmount.toFixed(2)})
                            </AlertDescription>
                          </Alert>
                        </div>
                      )}

                      {vatRate === 0 && (
                        <Alert>
                          <AlertDescription>
                            الفاتورة بدون ضرائب - كامل المبلغ للوسيط (€{calculations.totalAmount.toFixed(2)})
                          </AlertDescription>
                        </Alert>
                      )}

                      {/* Profit Display */}
                      <div className="grid grid-cols-2 gap-4 p-4 bg-secondary rounded-md">
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground">ربحنا</p>
                          <p className="text-lg font-bold text-green-600">€{calculations.ourProfit.toFixed(2)}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground">مبلغهم</p>
                          <p className="text-lg font-bold text-blue-600">€{calculations.theirAmount.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Template Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                اختيار القالب
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>قالب الفاتورة</Label>
                  <Select value={selectedTemplateId.toString()} onValueChange={(value) => setSelectedTemplateId(Number(value))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {dutchInvoiceTemplates.map((template) => (
                        <SelectItem key={template.id} value={template.id.toString()}>
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="p-4 bg-muted rounded-md">
                  <p className="text-sm text-muted-foreground">
                    {dutchInvoiceTemplates.find(t => t.id === selectedTemplateId)?.description}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Invoice Content */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                محتوى الفاتورة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="simple" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="simple">إدخال بسيط</TabsTrigger>
                  <TabsTrigger value="detailed">إدخال تفصيلي</TabsTrigger>
                </TabsList>
                
                <TabsContent value="simple" className="space-y-4">
                  <div className="space-y-2">
                    <Label>وصف الخدمة</Label>
                    <Input
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="مثال: خدمات استشارية، أعمال تطوير، إلخ"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>المبلغ (بدون ضريبة)</Label>
                      <Input
                        type="number"
                        value={invoiceAmount}
                        onChange={(e) => setInvoiceAmount(Number(e.target.value))}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>نسبة الضريبة</Label>
                      <Select value={vatRate.toString()} onValueChange={(value) => setVatRate(Number(value) as 21 | 9 | 0 | -1)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="21">21% - المعدل العادي</SelectItem>
                          <SelectItem value="9">9% - المعدل المخفض</SelectItem>
                          <SelectItem value="0">0% - معفى من الضريبة</SelectItem>
                          <SelectItem value="-1">فيرلخت - بدون ضريبة مضافة</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="detailed" className="space-y-4">
                  <div className="space-y-4">
                    {items.map((item, index) => (
                      <div key={item.id} className="grid grid-cols-12 gap-2 items-end p-4 border rounded-lg">
                        <div className="col-span-5 space-y-2">
                          <Label>الوصف</Label>
                          <Input
                            value={item.description}
                            onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                            placeholder="وصف البند"
                          />
                        </div>
                        <div className="col-span-2 space-y-2">
                          <Label>الكمية</Label>
                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateItem(item.id, 'quantity', Number(e.target.value))}
                            min="0"
                            step="0.01"
                          />
                        </div>
                        <div className="col-span-2 space-y-2">
                          <Label>السعر</Label>
                          <Input
                            type="number"
                            value={item.unitPrice}
                            onChange={(e) => updateItem(item.id, 'unitPrice', Number(e.target.value))}
                            min="0"
                            step="0.01"
                          />
                        </div>
                        <div className="col-span-2 space-y-2">
                          <Label>الضريبة %</Label>
                          <Select
                            value={item.vatRate.toString()}
                            onValueChange={(value) => updateItem(item.id, 'vatRate', Number(value))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="21">21%</SelectItem>
                              <SelectItem value="9">9%</SelectItem>
                              <SelectItem value="0">0%</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="col-span-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(item.id)}
                            disabled={items.length === 1}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    
                    <Button onClick={addItem} variant="outline" className="w-full">
                      <Plus className="h-4 w-4 ml-2" />
                      إضافة بند جديد
                    </Button>

                    {/* Items Total */}
                    <div className="border-t pt-4">
                      <div className="flex justify-end">
                        <div className="w-80 space-y-2">
                          <div className="flex justify-between">
                            <span>المجموع قبل الضريبة:</span>
                            <span className="font-mono">€{itemsTotal.subtotal.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>ضريبة القيمة المضافة:</span>
                            <span className="font-mono">€{itemsTotal.vatAmount.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-lg font-bold border-t pt-2">
                            <span>الإجمالي:</span>
                            <span className="font-mono">€{itemsTotal.total.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="space-y-2 mt-4">
                <Label>ملاحظات إضافية (اختياري)</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="أي ملاحظات إضافية للفاتورة..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-end">
            <Dialog open={sendEmailDialogOpen} onOpenChange={setSendEmailDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" disabled={!selectedClient?.email}>
                  <Mail className="h-4 w-4 ml-2" />
                  إرسال بالإيميل
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>إرسال الفاتورة بالإيميل</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>البريد الإلكتروني</Label>
                    <Input value={selectedClient?.email || ''} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>موضوع الرسالة</Label>
                    <Input
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      placeholder="فاتورة جديدة"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>نص الرسالة</Label>
                    <Textarea
                      value={emailMessage}
                      onChange={(e) => setEmailMessage(e.target.value)}
                      placeholder="مرحباً، نرسل لكم الفاتورة المرفقة..."
                      rows={4}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setSendEmailDialogOpen(false)}>
                    إلغاء
                  </Button>
                  <Button 
                    onClick={handleSendEmail}
                    disabled={sendEmailMutation.isPending}
                  >
                    <Send className="h-4 w-4 ml-2" />
                    {sendEmailMutation.isPending ? 'جاري الإرسال...' : 'إرسال'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button 
              onClick={handleSubmit}
              disabled={createInvoiceMutation.isPending || !selectedCompanyId || !selectedClientId}
            >
              <Download className="h-4 w-4 ml-2" />
              {createInvoiceMutation.isPending ? 'جاري إنشاء الفاتورة...' : 'إنشاء وتحميل PDF'}
            </Button>
          </div>
        </div>

        {/* Preview Section */}
        {showPreview && (
          <div className="lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]">
            <Card className="h-full">
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle>معاينة الفاتورة</CardTitle>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEditorMode(!isEditorMode)}
                  >
                    <Edit3 className="h-4 w-4 ml-1" />
                    {isEditorMode ? 'المعاينة العادية' : 'وضع التحرير'}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-4 h-[calc(100%-5rem)] overflow-auto">
                {invoiceData && !isEditorMode ? (
                  <div className="w-full" style={{ transform: 'scale(0.6)', transformOrigin: 'top center' }}>
                    <DutchInvoiceTemplate
                      data={invoiceData}
                      templateId={selectedTemplateId}
                    />
                  </div>
                ) : isEditorMode ? (
                  <AdvancedInvoiceEditor
                    elements={editableElements}
                    onElementsChange={setEditableElements}
                    canvasWidth={600}
                    canvasHeight={800}
                    onSave={() => {
                      toast({
                        title: 'تم حفظ التخصيصات',
                        description: 'تم حفظ تخصيصات القالب بنجاح',
                      });
                      setIsEditorMode(false);
                    }}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    اختر الشركة والعميل لعرض المعاينة
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}