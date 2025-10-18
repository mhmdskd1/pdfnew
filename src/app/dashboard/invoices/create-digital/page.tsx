'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Calculator, 
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle,
  DollarSign,
  Percent,
  UserCheck,
  TrendingUp,
  Save
} from 'lucide-react';
import type { Intermediary } from '@/types';

interface DistributionItem {
  id: string;
  intermediaryId: string;
  intermediaryName: string;
  percentage: number;
  amount: number;
}

interface DigitalInvoiceData {
  invoiceAmount: number;
  vatRate: number;
  vatAmount: number;
  totalAmount: number;
  amountWithoutVat: number;
  mainIntermediary: {
    id: string;
    name: string;
    percentage: number;
    amount: number;
  } | null;
  ourShare: {
    percentage: number;
    amount: number;
  };
  additionalIntermediaries: DistributionItem[];
}

export default function CreateDigitalInvoicePage() {
  const [invoiceData, setInvoiceData] = useState<DigitalInvoiceData>({
    invoiceAmount: 0,
    vatRate: 21,
    vatAmount: 0,
    totalAmount: 0,
    amountWithoutVat: 0,
    mainIntermediary: null,
    ourShare: { percentage: 0, amount: 0 },
    additionalIntermediaries: [],
  });
  
  const [isSaving, setIsSaving] = useState(false);
  
  const { hasPermission } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // جلب الوسطاء
  const { data: intermediaries } = useQuery<Intermediary[]>({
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

  // حفظ الفاتورة الرقمية
  const saveDigitalInvoiceMutation = useMutation({
    mutationFn: async (data: DigitalInvoiceData) => {
      const response = await fetch('/api/invoices/digital', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: () => {
      toast({
        title: 'تم حفظ الفاتورة الرقمية',
        description: 'تم حفظ فاتورة توزيع الأموال بنجاح',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: ['digital-invoices'] });
      // إعادة تعيين النموذج
      setInvoiceData({
        invoiceAmount: 0,
        vatRate: 21,
        vatAmount: 0,
        totalAmount: 0,
        amountWithoutVat: 0,
        mainIntermediary: null,
        ourShare: { percentage: 0, amount: 0 },
        additionalIntermediaries: [],
      });
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ في الحفظ',
        description: error.message,
        variant: 'error',
      });
    },
  });

  // حساب ضريبة VAT والمبالغ
  useEffect(() => {
    const amount = invoiceData.invoiceAmount || 0;
    const vatRate = invoiceData.vatRate || 0;
    
    let vatAmount = 0;
    if (vatRate === -1) {
      vatAmount = amount * 0.09; // VAT Verlicht
    } else if (vatRate > 0) {
      vatAmount = amount * (vatRate / 100);
    }
    
    const totalAmount = amount + vatAmount;
    const amountWithoutVat = amount;
    
    setInvoiceData(prev => ({
      ...prev,
      vatAmount,
      totalAmount,
      amountWithoutVat,
    }));
  }, [invoiceData.invoiceAmount, invoiceData.vatRate]);

  // حساب توزيع الأموال
  useEffect(() => {
    const baseAmount = invoiceData.amountWithoutVat;
    let totalDistributed = 0;
    
    // حساب نصيب الوسيط الرئيسي
    if (invoiceData.mainIntermediary && invoiceData.mainIntermediary.percentage > 0) {
      const mainAmount = baseAmount * (invoiceData.mainIntermediary.percentage / 100);
      totalDistributed += mainAmount;
      
      setInvoiceData(prev => ({
        ...prev,
        mainIntermediary: prev.mainIntermediary ? {
          ...prev.mainIntermediary,
          amount: mainAmount,
        } : null,
      }));
    }
    
    // حساب نصيب الوسطاء الإضافيين
    const updatedAdditionals = invoiceData.additionalIntermediaries.map(item => {
      const amount = baseAmount * (item.percentage / 100);
      totalDistributed += amount;
      return { ...item, amount };
    });
    
    // حساب نصيبنا
    const ourAmount = baseAmount - totalDistributed;
    const ourPercentage = baseAmount > 0 ? (ourAmount / baseAmount) * 100 : 0;
    
    setInvoiceData(prev => ({
      ...prev,
      additionalIntermediaries: updatedAdditionals,
      ourShare: {
        percentage: ourPercentage,
        amount: ourAmount,
      },
    }));
  }, [
    invoiceData.amountWithoutVat,
    invoiceData.mainIntermediary?.percentage,
    invoiceData.additionalIntermediaries.map(i => i.percentage).join(','),
  ]);

  const handleAmountChange = (value: number) => {
    setInvoiceData(prev => ({ ...prev, invoiceAmount: value }));
  };

  const handleVatRateChange = (value: number) => {
    setInvoiceData(prev => ({ ...prev, vatRate: value }));
  };

  const handleMainIntermediaryChange = (intermediaryId: string, percentage: number) => {
    const intermediary = intermediaries?.find(i => i.id === intermediaryId);
    if (intermediary) {
      setInvoiceData(prev => ({
        ...prev,
        mainIntermediary: {
          id: intermediary.id,
          name: intermediary.name,
          percentage,
          amount: 0, // سيتم حسابه تلقائياً
        },
      }));
    }
  };

  const addAdditionalIntermediary = () => {
    const newItem: DistributionItem = {
      id: Date.now().toString(),
      intermediaryId: '',
      intermediaryName: '',
      percentage: 0,
      amount: 0,
    };
    
    setInvoiceData(prev => ({
      ...prev,
      additionalIntermediaries: [...prev.additionalIntermediaries, newItem],
    }));
  };

  const removeAdditionalIntermediary = (id: string) => {
    setInvoiceData(prev => ({
      ...prev,
      additionalIntermediaries: prev.additionalIntermediaries.filter(item => item.id !== id),
    }));
  };

  const updateAdditionalIntermediary = (id: string, field: keyof DistributionItem, value: any) => {
    setInvoiceData(prev => ({
      ...prev,
      additionalIntermediaries: prev.additionalIntermediaries.map(item => {
        if (item.id === id) {
          const updated = { ...item, [field]: value };
          
          // تحديث اسم الوسيط عند تغيير ID
          if (field === 'intermediaryId') {
            const intermediary = intermediaries?.find(i => i.id === value);
            updated.intermediaryName = intermediary?.name || '';
          }
          
          return updated;
        }
        return item;
      }),
    }));
  };

  const handleSave = () => {
    setIsSaving(true);
    saveDigitalInvoiceMutation.mutate(invoiceData);
    setIsSaving(false);
  };

  const getTotalPercentage = () => {
    const mainPercentage = invoiceData.mainIntermediary?.percentage || 0;
    const additionalPercentages = invoiceData.additionalIntermediaries.reduce(
      (sum, item) => sum + item.percentage, 0
    );
    return mainPercentage + additionalPercentages;
  };

  const isValid = () => {
    return (
      invoiceData.invoiceAmount > 0 &&
      getTotalPercentage() <= 100 &&
      invoiceData.ourShare.amount >= 0
    );
  };

  if (!hasPermission('create_invoices')) {
    return (
      <div className="text-center py-8 text-gray-500">
        <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p>ليس لديك صلاحية لإنشاء الفواتير</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* العنوان الرئيسي */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">إنشاء فاتورة رقمية</h1>
          <p className="text-gray-600 mt-2">تسجيل توزيع الأموال والعمولات بين الوسطاء</p>
        </div>
        
        <Button
          onClick={handleSave}
          disabled={!isValid() || isSaving}
          className="flex items-center gap-2"
        >
          {isSaving ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
          ) : (
            <Save className="h-4 w-4" />
          )}
          حفظ الفاتورة الرقمية
        </Button>
      </div>

      {/* شريط الحالة */}
      <Card className={`border-l-4 ${isValid() ? 'border-l-green-500' : 'border-l-orange-500'}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                {invoiceData.invoiceAmount > 0 ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-orange-500" />
                )}
                <span className="text-sm font-medium">مبلغ الفاتورة</span>
              </div>
              
              <div className="flex items-center gap-2">
                {getTotalPercentage() <= 100 ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-500" />
                )}
                <span className="text-sm font-medium">توزيع النسب ({getTotalPercentage().toFixed(1)}%)</span>
              </div>
              
              <div className="flex items-center gap-2">
                {invoiceData.ourShare.amount >= 0 ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-500" />
                )}
                <span className="text-sm font-medium">نصيبنا متزن</span>
              </div>
            </div>
            
            <Badge variant={isValid() ? 'default' : 'destructive'}>
              {isValid() ? 'جاهز للحفظ' : 'يحتاج مراجعة'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* بيانات الفاتورة */}
        <div className="lg:col-span-2 space-y-6">
          {/* المبالغ الأساسية */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                المبالغ والضرائب
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>مبلغ الفاتورة (€) *</Label>
                  <div className="relative">
                    <DollarSign className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      type="number"
                      step="0.01"
                      value={invoiceData.invoiceAmount || ''}
                      onChange={(e) => handleAmountChange(parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                      className="pr-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>معدل VAT</Label>
                  <Select
                    value={invoiceData.vatRate.toString()}
                    onValueChange={(value) => handleVatRateChange(parseFloat(value))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="21">21% - معدل عادي</SelectItem>
                      <SelectItem value="9">9% - معدل مخفض</SelectItem>
                      <SelectItem value="0">0% - بدون ضريبة</SelectItem>
                      <SelectItem value="-1">VAT Verlicht - معدل خاص</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <p className="text-sm text-gray-600">قيمة VAT</p>
                  <p className="font-bold text-blue-600">€{invoiceData.vatAmount.toFixed(2)}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">المبلغ بدون VAT</p>
                  <p className="font-bold">€{invoiceData.amountWithoutVat.toFixed(2)}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">المبلغ الإجمالي</p>
                  <p className="font-bold text-green-600">€{invoiceData.totalAmount.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* الوسيط الرئيسي */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                الوسيط الرئيسي
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>اختيار الوسيط</Label>
                  <Select
                    value={invoiceData.mainIntermediary?.id || ''}
                    onValueChange={(value) => {
                      if (value) {
                        handleMainIntermediaryChange(value, invoiceData.mainIntermediary?.percentage || 0);
                      } else {
                        setInvoiceData(prev => ({ ...prev, mainIntermediary: null }));
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الوسيط الرئيسي" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">بدون وسيط رئيسي</SelectItem>
                      {intermediaries?.map((intermediary) => (
                        <SelectItem key={intermediary.id} value={intermediary.id}>
                          <div className="flex items-center gap-2">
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

                {invoiceData.mainIntermediary && (
                  <div className="space-y-2">
                    <Label>نسبته (%)</Label>
                    <div className="relative">
                      <Percent className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        type="number"
                        step="0.01"
                        max="100"
                        value={invoiceData.mainIntermediary.percentage || ''}
                        onChange={(e) => {
                          const percentage = parseFloat(e.target.value) || 0;
                          setInvoiceData(prev => ({
                            ...prev,
                            mainIntermediary: prev.mainIntermediary ? {
                              ...prev.mainIntermediary,
                              percentage,
                            } : null,
                          }));
                        }}
                        placeholder="0.00"
                        className="pr-10"
                      />
                    </div>
                  </div>
                )}
              </div>

              {invoiceData.mainIntermediary && (
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{invoiceData.mainIntermediary.name}</span>
                    <span className="font-bold text-blue-600">
                      €{invoiceData.mainIntermediary.amount.toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* الوسطاء الإضافيين */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                وسطاء إضافيين
              </CardTitle>
              <Button onClick={addAdditionalIntermediary} size="sm" variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                إضالفة وسيط
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {invoiceData.additionalIntermediaries.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <UserCheck className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>لا يوجد وسطاء إضافيين</p>
                  <Button onClick={addAdditionalIntermediary} variant="outline" className="mt-2">
                    <Plus className="h-4 w-4 mr-2" />
                    إضافة أول وسيط إضافي
                  </Button>
                </div>
              ) : (
                invoiceData.additionalIntermediaries.map((item, index) => (
                  <Card key={item.id} className="border">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center mb-3">
                        <Badge variant="outline">وسيط إضافي {index + 1}</Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeAdditionalIntermediary(item.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>الوسيط</Label>
                          <Select
                            value={item.intermediaryId}
                            onValueChange={(value) => updateAdditionalIntermediary(item.id, 'intermediaryId', value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="اختر الوسيط" />
                            </SelectTrigger>
                            <SelectContent>
                              {intermediaries?.map((intermediary) => (
                                <SelectItem key={intermediary.id} value={intermediary.id}>
                                  {intermediary.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="space-y-2">
                          <Label>النسبة (%)</Label>
                          <div className="relative">
                            <Percent className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input
                              type="number"
                              step="0.01"
                              max="100"
                              value={item.percentage || ''}
                              onChange={(e) => updateAdditionalIntermediary(item.id, 'percentage', parseFloat(e.target.value) || 0)}
                              placeholder="0.00"
                              className="pr-10"
                            />
                          </div>
                        </div>
                      </div>
                      
                      {item.intermediaryName && item.amount > 0 && (
                        <div className="mt-3 p-2 bg-gray-50 rounded flex justify-between">
                          <span className="text-sm font-medium">{item.intermediaryName}</span>
                          <span className="text-sm font-bold">€{item.amount.toFixed(2)}</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* ملخص التوزيع */}
        <div>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                ملخص التوزيع
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">المبلغ الأساسي:</span>
                  <span className="font-medium">€{invoiceData.amountWithoutVat.toFixed(2)}</span>
                </div>
                
                <div className="border-t my-4"></div>
                
                {invoiceData.mainIntermediary && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 truncate">{invoiceData.mainIntermediary.name}:</span>
                    <span className="font-medium text-blue-600">€{invoiceData.mainIntermediary.amount.toFixed(2)}</span>
                  </div>
                )}
                
                {invoiceData.additionalIntermediaries.map((item) => (
                  item.intermediaryName && (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-600 truncate">{item.intermediaryName}:</span>
                      <span className="font-medium">€{item.amount.toFixed(2)}</span>
                    </div>
                  )
                ))}
                
                <div className="border-t my-4"></div>
                
                <div className="flex justify-between font-bold">
                  <span>نصيبنا:</span>
                  <span className={`${invoiceData.ourShare.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    €{invoiceData.ourShare.amount.toFixed(2)}
                  </span>
                </div>
                
                <div className="text-center text-sm text-gray-600">
                  نسبتنا: {invoiceData.ourShare.percentage.toFixed(1)}%
                </div>
                
                <div className="border-t my-4"></div>
                
                <div className="flex justify-between font-bold text-lg">
                  <span>الإجمالي:</span>
                  <span className="text-green-600">€{invoiceData.totalAmount.toFixed(2)}</span>
                </div>
              </div>
              
              {getTotalPercentage() > 100 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600 text-center">
                    تحذير: مجموع النسب يتجاوز 100%
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}