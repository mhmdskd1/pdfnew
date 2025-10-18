'use client';

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { insertContactSchema, Contact, FormData } from "@/lib/schemas/contact";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2, CheckCircle, XCircle, Shield, Save, AlertCircle } from "lucide-react";

const formSchema = insertContactSchema.extend({
  userId: insertContactSchema.shape.userId,
});

interface AddCustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCustomerAdded?: (customer: any) => void;
  existingContact?: Contact | null;
}

interface ValidationState {
  status: 'idle' | 'loading' | 'success' | 'error';
  message?: string;
}

type VerificationState = 'not_verified' | 'verifying' | 'verified' | 'failed';

export function AddCustomerDialog({ 
  open, 
  onOpenChange,
  onCustomerAdded,
  existingContact 
}: AddCustomerDialogProps) {
  const { toast } = useToast();
  const [customerType, setCustomerType] = useState<'eu' | 'non-eu'>('eu');
  const [btwValidation, setBtwValidation] = useState<ValidationState>({ status: 'idle' });
  const [kvkValidation, setKvkValidation] = useState<ValidationState>({ status: 'idle' });
  const [verificationState, setVerificationState] = useState<VerificationState>('not_verified');

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      address: "",
      iban: "",
      btwNumber: undefined,
      kvkNumber: undefined,
      email: undefined,
      phone: undefined,
      notes: undefined,
    },
  });

  // تحميل البيانات عند التعديل
  useEffect(() => {
    if (existingContact) {
      form.reset({
        name: existingContact.name,
        address: existingContact.address,
        iban: existingContact.iban,
        btwNumber: existingContact.btwNumber || undefined,
        kvkNumber: existingContact.kvkNumber || undefined,
        email: existingContact.email || undefined,
        phone: existingContact.phone || undefined,
        notes: existingContact.notes || undefined,
        userId: existingContact.userId,
      });
      
      const hasEuData = existingContact.btwNumber || existingContact.kvkNumber;
      setCustomerType(hasEuData ? 'eu' : 'non-eu');
    }
  }, [existingContact, form]);

  // Mutation لإنشاء أو تحديث العميل
  const createContactMutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (existingContact) {
        const res = await apiRequest('PATCH', `/api/contacts/${existingContact.id}`, data);
        return res.json();
      } else {
        const res = await apiRequest('POST', '/api/contacts', data);
        return res.json();
      }
    },
    onSuccess: (customer) => {
      toast({
        title: existingContact ? "تم تحديث البيانات بنجاح" : "تم إضافة العميل بنجاح",
        description: existingContact ? "تم حفظ التعديلات" : "تم حفظ بيانات العميل الجديد",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/contacts'] });
      onCustomerAdded?.(customer);
      onOpenChange(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "خطأ",
        description: error.message || (existingContact ? "فشل تحديث العميل" : "فشل إضافة العميل"),
        variant: "destructive",
      });
    },
  });

  // إعادة تعيين النموذج
  const resetForm = () => {
    form.reset();
    setBtwValidation({ status: 'idle' });
    setKvkValidation({ status: 'idle' });
    setVerificationState('not_verified');
  };

  // التحقق من رقم BTW
  const validateBTW = async () => {
    const btwNumber = form.getValues('btwNumber');
    
    if (!btwNumber) {
      return { valid: false, error: "يرجى إدخال رقم BTW" };
    }

    setBtwValidation({ status: 'loading' });

    try {
      const res = await apiRequest('POST', '/api/validate/btw', { btwNumber });
      const response = await res.json();

      if (response.valid) {
        setBtwValidation({ 
          status: 'success', 
          message: 'رقم BTW صحيح ✓' 
        });
        
        // ملء البيانات تلقائياً
        if (response.companyName) {
          form.setValue('name', response.companyName);
        }
        if (response.companyAddress) {
          form.setValue('address', response.companyAddress.replace(/\n/g, ', '));
        }

        return { valid: true };
      } else {
        setBtwValidation({ 
          status: 'error', 
          message: response.error || 'رقم BTW غير صحيح' 
        });
        return { valid: false, error: response.error };
      }
    } catch (error: any) {
      setBtwValidation({ 
        status: 'error', 
        message: 'فشل التحقق' 
      });
      return { valid: false, error: "فشل الاتصال بخدمة التحقق" };
    }
  };

  // التحقق من رقم KVK
  const validateKVK = async () => {
    const kvkNumber = form.getValues('kvkNumber');
    
    if (!kvkNumber) {
      return { valid: false, error: "يرجى إدخال رقم KVK" };
    }

    setKvkValidation({ status: 'loading' });

    try {
      const res = await apiRequest('POST', '/api/validate/kvk', { kvkNumber });
      const response = await res.json();

      if (response.valid) {
        setKvkValidation({ 
          status: 'success', 
          message: 'رقم KVK صحيح ✓' 
        });
        
        // ملء البيانات تلقائياً إذا لم تكن موجودة
        if (response.companyName && !form.getValues('name')) {
          form.setValue('name', response.companyName);
        }
        if (response.companyAddress && !form.getValues('address')) {
          form.setValue('address', response.companyAddress);
        }
        
        return { valid: true };
      } else {
        setKvkValidation({ 
          status: 'error', 
          message: response.error || 'رقم KVK غير صحيح' 
        });
        return { valid: false, error: response.error };
      }
    } catch (error: any) {
      setKvkValidation({ 
        status: 'error', 
        message: 'فشل التحقق' 
      });
      return { valid: false, error: "فشل الاتصال بخدمة التحقق" };
    }
  };

  // التحقق والتحضير للحفظ
  const verifyAndPrepareForSave = async () => {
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
        title: "فشل التحقق",
        description: errors.join(' و '),
        variant: "destructive",
      });
      
      return;
    }

    setVerificationState('verified');
    toast({
      title: "تم التحقق بنجاح",
      description: "يمكنك الآن حفظ بيانات العميل",
    });
  };

  // معالج الإرسال
  const onSubmit = (data: FormData) => {
    if (existingContact) {
      createContactMutation.mutate(data);
      return;
    }
    
    // للعملاء الأوروبيين: التحقق أولاً
    if (customerType === 'eu' && verificationState !== 'verified') {
      verifyAndPrepareForSave();
      return;
    }
    
    createContactMutation.mutate(data);
  };

  // أيقونات التحقق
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

  // تغيير نوع العميل
  const handleTabChange = (value: string) => {
    setCustomerType(value as 'eu' | 'non-eu');
    resetForm();
  };

  // محتوى زر الإرسال
  const getSubmitButtonContent = () => {
    if (customerType === 'non-eu') {
      return createContactMutation.isPending ? (
        <>
          <Loader2 className="h-4 w-4 ml-2 animate-spin" />
          جاري الحفظ...
        </>
      ) : (
        <>
          <Save className="h-4 w-4 ml-2" />
          {existingContact ? "تحديث البيانات" : "حفظ العميل"}
        </>
      );
    }

    if (verificationState === 'not_verified' || verificationState === 'failed') {
      return (
        <>
          <Shield className="h-4 w-4 ml-2" />
          تحقق من البيانات وحفظ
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

    if (verificationState === 'verified') {
      return createContactMutation.isPending ? (
        <>
          <Loader2 className="h-4 w-4 ml-2 animate-spin" />
          جاري الحفظ...
        </>
      ) : (
        <>
          <Save className="h-4 w-4 ml-2" />
          {existingContact ? "تحديث البيانات" : "حفظ العميل"}
        </>
      );
    }
  };

  // حالة تعطيل الزر
  const isSubmitDisabled = () => {
    if (customerType === 'non-eu') {
      return createContactMutation.isPending;
    }
    return verificationState === 'verifying' || createContactMutation.isPending;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {existingContact ? "تعديل بيانات العميل" : "إضافة عميل جديد"}
          </DialogTitle>
        </DialogHeader>

        <Tabs value={customerType} onValueChange={handleTabChange} dir="rtl">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="eu">
              عميل داخل الاتحاد الأوروبي
            </TabsTrigger>
            <TabsTrigger value="non-eu">
              عميل خارج الاتحاد الأوروبي
            </TabsTrigger>
          </TabsList>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* تبويب العملاء الأوروبيين */}
              <TabsContent value="eu" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>اسم العميل *</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="اسم الشركة أو العميل"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>البريد الإلكتروني</FormLabel>
                        <FormControl>
                          <Input 
                            {...field}
                            value={field.value || ""}
                            type="email"
                            placeholder="example@company.com"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>العنوان *</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field}
                          placeholder="العنوان الكامل للعميل"
                          rows={2}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="iban"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رقم IBAN *</FormLabel>
                      <FormControl>
                        <Input 
                          {...field}
                          placeholder="NL91ABNA0417164300"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="btwNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>رقم BTW *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input 
                              {...field}
                              value={field.value || ""}
                              placeholder="NL868499146B01"
                              onChange={(e) => {
                                field.onChange(e);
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
                        </FormControl>
                        {btwValidation.message && (
                          <p className={`text-xs ${btwValidation.status === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                            {btwValidation.message}
                          </p>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="kvkNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>رقم KVK *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input 
                              {...field}
                              value={field.value || ""}
                              placeholder="98446908"
                              onChange={(e) => {
                                field.onChange(e);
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
                        </FormControl>
                        {kvkValidation.message && (
                          <p className={`text-xs ${kvkValidation.status === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                            {kvkValidation.message}
                          </p>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رقم الهاتف</FormLabel>
                      <FormControl>
                        <Input 
                          {...field}
                          value={field.value || ""}
                          placeholder="+31 6 12345678"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ملاحظات</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field}
                          value={field.value || ""}
                          placeholder="أي ملاحظات إضافية عن العميل"
                          rows={3}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              {/* تبويب العملاء غير الأوروبيين */}
              <TabsContent value="non-eu" className="space-y-4">
                <Alert className="bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800">
                  <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <AlertDescription className="text-amber-800 dark:text-amber-200">
                    تنبيه: هذا النموذج مخصص للشركات خارج الاتحاد الأوروبي ولا يتضمن التحقق التلقائي من البيانات. 
                    يرجى التأكد من صحة المعلومات المدخلة.
                  </AlertDescription>
                </Alert>

                {/* نفس الحقول مع تعطيل التحقق */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>اسم العميل *</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="اسم الشركة أو العميل"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>البريد الإلكتروني</FormLabel>
                        <FormControl>
                          <Input 
                            {...field}
                            value={field.value || ""}
                            type="email"
                            placeholder="example@company.com"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>العنوان *</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field}
                          placeholder="العنوان الكامل للعميل"
                          rows={2}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="iban"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رقم IBAN *</FormLabel>
                      <FormControl>
                        <Input 
                          {...field}
                          placeholder="NL91ABNA0417164300"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="btwNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>رقم BTW (اختياري)</FormLabel>
                        <FormControl>
                          <Input 
                            {...field}
                            value={field.value || ""}
                            placeholder="رقم التعريف الضريبي"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="kvkNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>رقم السجل التجاري (اختياري)</FormLabel>
                        <FormControl>
                          <Input 
                            {...field}
                            value={field.value || ""}
                            placeholder="رقم السجل التجاري"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رقم الهاتف</FormLabel>
                      <FormControl>
                        <Input 
                          {...field}
                          value={field.value || ""}
                          placeholder="+1 234 567 8900"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ملاحظات</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field}
                          value={field.value || ""}
                          placeholder="أي ملاحظات إضافية عن العميل"
                          rows={3}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    onOpenChange(false);
                    resetForm();
                  }}
                >
                  إلغاء
                </Button>
                <Button 
                  type="submit" 
                  disabled={isSubmitDisabled()}
                >
                  {getSubmitButtonContent()}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}