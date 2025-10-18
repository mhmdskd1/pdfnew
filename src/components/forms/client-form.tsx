'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { clientSchema, type ClientFormData, type Client } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '@/components/ui/dialog';
import { 
  Loader2, 
  CheckCircle, 
  XCircle, 
  Shield, 
  Save, 
  AlertCircle 
} from 'lucide-react';

interface ClientFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client?: Client | null;
  onSuccess?: () => void;
}

interface ValidationState {
  status: 'idle' | 'loading' | 'success' | 'error';
  message?: string;
}

type VerificationState = 'not_verified' | 'verifying' | 'verified' | 'failed';

export function ClientForm({ open, onOpenChange, client, onSuccess }: ClientFormProps) {
  const [clientType, setClientType] = useState<'eu' | 'non-eu'>('eu');
  const [btwValidation, setBtwValidation] = useState<ValidationState>({ status: 'idle' });
  const [kvkValidation, setKvkValidation] = useState<ValidationState>({ status: 'idle' });
  const [verificationState, setVerificationState] = useState<VerificationState>('not_verified');

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: '',
      address: '',
      iban: '',
      email: '',
      phone: '',
      btwNumber: '',
      kvkNumber: '',
      notes: '',
      isEuClient: false,
    },
  });

  // تحميل بيانات العميل للتعديل
  useEffect(() => {
    if (client) {
      form.reset({
        name: client.name,
        address: client.address,
        iban: client.iban,
        email: client.email || '',
        phone: client.phone || '',
        btwNumber: client.btwNumber || '',
        kvkNumber: client.kvkNumber || '',
        notes: client.notes || '',
        isEuClient: client.isEuClient,
      });
      setClientType(client.isEuClient ? 'eu' : 'non-eu');
    }
  }, [client, form]);

  // Mutation لحفظ العميل
  const saveClientMutation = useMutation({
    mutationFn: async (data: ClientFormData) => {
      const url = client ? `/api/clients/${client.id}` : '/api/clients';
      const method = client ? 'PATCH' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          ...data,
          isEuClient: clientType === 'eu',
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
        title: client ? 'تم تحديث العميل' : 'تم إضافة العميل',
        description: client ? 'تم حفظ التعديلات بنجاح' : 'تم إضافة العميل الجديد بنجاح',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      onSuccess?.();
      handleClose();
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ',
        description: error.message,
        variant: 'error',
      });
    },
  });

  // التحقق من BTW
  const validateBTW = async () => {
    const btwNumber = form.getValues('btwNumber');
    if (!btwNumber) return { valid: false, error: 'يرجى إدخال رقم BTW' };

    setBtwValidation({ status: 'loading' });

    try {
      const response = await fetch('/api/validate/btw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({ btwNumber }),
      });

      const result = await response.json();

      if (result.valid) {
        setBtwValidation({ status: 'success', message: 'رقم BTW صحيح ✓' });
        
        // ملء البيانات تلقائياً
        if (result.data?.companyName) {
          form.setValue('name', result.data.companyName);
        }
        if (result.data?.companyAddress) {
          form.setValue('address', result.data.companyAddress);
        }

        return { valid: true };
      } else {
        setBtwValidation({ status: 'error', message: result.message });
        return { valid: false, error: result.message };
      }
    } catch (error: any) {
      setBtwValidation({ status: 'error', message: 'فشل التحقق' });
      return { valid: false, error: 'فشل الاتصال بخدمة التحقق' };
    }
  };

  // التحقق من KVK
  const validateKVK = async () => {
    const kvkNumber = form.getValues('kvkNumber');
    if (!kvkNumber) return { valid: false, error: 'يرجى إدخال رقم KVK' };

    setKvkValidation({ status: 'loading' });

    try {
      const response = await fetch('/api/validate/kvk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({ kvkNumber }),
      });

      const result = await response.json();

      if (result.valid) {
        setKvkValidation({ status: 'success', message: 'رقم KVK صحيح ✓' });
        
        // ملء البيانات تلقائياً إذا لم تكن موجودة
        if (result.data?.companyName && !form.getValues('name')) {
          form.setValue('name', result.data.companyName);
        }
        if (result.data?.companyAddress && !form.getValues('address')) {
          form.setValue('address', result.data.companyAddress);
        }

        return { valid: true };
      } else {
        setKvkValidation({ status: 'error', message: result.message });
        return { valid: false, error: result.message };
      }
    } catch (error: any) {
      setKvkValidation({ status: 'error', message: 'فشل التحقق' });
      return { valid: false, error: 'فشل الاتصال بخدمة التحقق' };
    }
  };

  // التحقق من البيانات قبل الحفظ
  const verifyAndSave = async () => {
    if (clientType === 'non-eu') {
      form.handleSubmit(onSubmit)();
      return;
    }

    setVerificationState('verifying');

    const [btwResult, kvkResult] = await Promise.all([
      validateBTW(),
      validateKVK()
    ]);

    if (!btwResult.valid || !kvkResult.valid) {
      setVerificationState('failed');
      const errors = [];
      if (!btwResult.valid) errors.push(btwResult.error || 'رقم BTW غير صحيح');
      if (!kvkResult.valid) errors.push(kvkResult.error || 'رقم KVK غير صحيح');
      
      toast({
        title: 'فشل التحقق',
        description: errors.join(' و '),
        variant: 'error',
      });
      return;
    }

    setVerificationState('verified');
    form.handleSubmit(onSubmit)();
  };

  const onSubmit = (data: ClientFormData) => {
    saveClientMutation.mutate(data);
  };

  const handleClose = () => {
    form.reset();
    setBtwValidation({ status: 'idle' });
    setKvkValidation({ status: 'idle' });
    setVerificationState('not_verified');
    setClientType('eu');
    onOpenChange(false);
  };

  const getValidationIcon = (state: ValidationState) => {
    if (state.status === 'loading') {
      return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
    }
    if (state.status === 'success') {
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    }
    if (state.status === 'error') {
      return <XCircle className="h-4 w-4 text-red-600" />;
    }
    return null;
  };

  const getSubmitButtonContent = () => {
    if (clientType === 'non-eu') {
      return saveClientMutation.isPending ? (
        <>
          <Loader2 className="h-4 w-4 ml-2 animate-spin" />
          جاري الحفظ...
        </>
      ) : (
        <>
          <Save className="h-4 w-4 ml-2" />
          {client ? 'تحديث العميل' : 'حفظ العميل'}
        </>
      );
    }

    if (verificationState === 'not_verified' || verificationState === 'failed') {
      return (
        <>
          <Shield className="h-4 w-4 ml-2" />
          تحقق وحفظ
        </>
      );
    }

    if (verificationState === 'verifying') {
      return (
        <>
          <Loader2 className="h-4 w-4 ml-2 animate-spin" />
          جاري التحقق...
        </>
      );
    }

    return saveClientMutation.isPending ? (
      <>
        <Loader2 className="h-4 w-4 ml-2 animate-spin" />
        جاري الحفظ...
      </>
    ) : (
      <>
        <Save className="h-4 w-4 ml-2" />
        {client ? 'تحديث العميل' : 'حفظ العميل'}
      </>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {client ? 'تعديل بيانات العميل' : 'إضافة عميل جديد'}
          </DialogTitle>
        </DialogHeader>

        <Tabs value={clientType} onValueChange={(value) => setClientType(value as 'eu' | 'non-eu')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="eu">عميل داخل الاتحاد الأوروبي</TabsTrigger>
            <TabsTrigger value="non-eu">عميل خارج الاتحاد الأوروبي</TabsTrigger>
          </TabsList>

          <form className="space-y-4 mt-4">
            {/* تبويب العملاء الأوروبيين */}
            <TabsContent value="eu" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">اسم العميل *</Label>
                  <Input
                    id="name"
                    {...form.register('name')}
                    placeholder="اسم الشركة أو العميل"
                  />
                  {form.formState.errors.name && (
                    <p className="text-sm text-red-600">
                      {form.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <Input
                    id="email"
                    type="email"
                    {...form.register('email')}
                    placeholder="example@company.com"
                  />
                  {form.formState.errors.email && (
                    <p className="text-sm text-red-600">
                      {form.formState.errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">العنوان *</Label>
                <Textarea
                  id="address"
                  {...form.register('address')}
                  placeholder="العنوان الكامل للعميل"
                  rows={2}
                />
                {form.formState.errors.address && (
                  <p className="text-sm text-red-600">
                    {form.formState.errors.address.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="iban">رقم IBAN *</Label>
                <Input
                  id="iban"
                  {...form.register('iban')}
                  placeholder="NL91ABNA0417164300"
                />
                {form.formState.errors.iban && (
                  <p className="text-sm text-red-600">
                    {form.formState.errors.iban.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="btwNumber">رقم BTW *</Label>
                  <div className="relative">
                    <Input
                      id="btwNumber"
                      {...form.register('btwNumber')}
                      placeholder="NL868499146B01"
                      onChange={(e) => {
                        form.setValue('btwNumber', e.target.value);
                        if (verificationState === 'verified' || verificationState === 'failed') {
                          setVerificationState('not_verified');
                          setBtwValidation({ status: 'idle' });
                        }
                      }}
                    />
                    <div className="absolute left-2 top-1/2 -translate-y-1/2">
                      {getValidationIcon(btwValidation)}
                    </div>
                  </div>
                  {btwValidation.message && (
                    <p className={`text-xs ${btwValidation.status === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                      {btwValidation.message}
                    </p>
                  )}
                  {form.formState.errors.btwNumber && (
                    <p className="text-sm text-red-600">
                      {form.formState.errors.btwNumber.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="kvkNumber">رقم KVK *</Label>
                  <div className="relative">
                    <Input
                      id="kvkNumber"
                      {...form.register('kvkNumber')}
                      placeholder="98446908"
                      onChange={(e) => {
                        form.setValue('kvkNumber', e.target.value);
                        if (verificationState === 'verified' || verificationState === 'failed') {
                          setVerificationState('not_verified');
                          setKvkValidation({ status: 'idle' });
                        }
                      }}
                    />
                    <div className="absolute left-2 top-1/2 -translate-y-1/2">
                      {getValidationIcon(kvkValidation)}
                    </div>
                  </div>
                  {kvkValidation.message && (
                    <p className={`text-xs ${kvkValidation.status === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                      {kvkValidation.message}
                    </p>
                  )}
                  {form.formState.errors.kvkNumber && (
                    <p className="text-sm text-red-600">
                      {form.formState.errors.kvkNumber.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">رقم الهاتف</Label>
                <Input
                  id="phone"
                  {...form.register('phone')}
                  placeholder="+31 6 12345678"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">ملاحظات</Label>
                <Textarea
                  id="notes"
                  {...form.register('notes')}
                  placeholder="أي ملاحظات إضافية عن العميل"
                  rows={3}
                />
              </div>
            </TabsContent>

            {/* تبويب العملاء غير الأوروبيين */}
            <TabsContent value="non-eu" className="space-y-4">
              <Alert className="bg-amber-50 border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-800">
                  تنبيه: هذا النموذج مخصص للشركات خارج الاتحاد الأوروبي ولا يتضمن التحقق التلقائي من البيانات.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name-non-eu">اسم العميل *</Label>
                  <Input
                    id="name-non-eu"
                    {...form.register('name')}
                    placeholder="اسم الشركة أو العميل"
                  />
                  {form.formState.errors.name && (
                    <p className="text-sm text-red-600">
                      {form.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email-non-eu">البريد الإلكتروني</Label>
                  <Input
                    id="email-non-eu"
                    type="email"
                    {...form.register('email')}
                    placeholder="example@company.com"
                  />
                  {form.formState.errors.email && (
                    <p className="text-sm text-red-600">
                      {form.formState.errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address-non-eu">العنوان *</Label>
                <Textarea
                  id="address-non-eu"
                  {...form.register('address')}
                  placeholder="العنوان الكامل للعميل"
                  rows={2}
                />
                {form.formState.errors.address && (
                  <p className="text-sm text-red-600">
                    {form.formState.errors.address.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="iban-non-eu">رقم الحساب البنكي *</Label>
                <Input
                  id="iban-non-eu"
                  {...form.register('iban')}
                  placeholder="رقم الحساب البنكي أو IBAN"
                />
                {form.formState.errors.iban && (
                  <p className="text-sm text-red-600">
                    {form.formState.errors.iban.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="btwNumber-non-eu">رقم التعريف الضريبي (اختياري)</Label>
                  <Input
                    id="btwNumber-non-eu"
                    {...form.register('btwNumber')}
                    placeholder="رقم التعريف الضريبي"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="kvkNumber-non-eu">رقم السجل التجاري (اختياري)</Label>
                  <Input
                    id="kvkNumber-non-eu"
                    {...form.register('kvkNumber')}
                    placeholder="رقم السجل التجاري"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone-non-eu">رقم الهاتف</Label>
                <Input
                  id="phone-non-eu"
                  {...form.register('phone')}
                  placeholder="+1 234 567 8900"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes-non-eu">ملاحظات</Label>
                <Textarea
                  id="notes-non-eu"
                  {...form.register('notes')}
                  placeholder="أي ملاحظات إضافية عن العميل"
                  rows={3}
                />
              </div>
            </TabsContent>
          </form>
        </Tabs>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
          >
            إلغاء
          </Button>
          <Button 
            type="button"
            onClick={verifyAndSave}
            disabled={verificationState === 'verifying' || saveClientMutation.isPending}
          >
            {getSubmitButtonContent()}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}