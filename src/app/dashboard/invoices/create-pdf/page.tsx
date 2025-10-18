'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { InvoiceForm } from '@/components/forms/invoice-form';
import { InvoicePreview } from '@/components/forms/invoice-preview';
import { 
  FileText, 
  Eye,
  Send,
  Download,
  Save,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import type { Company, Client, Intermediary } from '@/types';

interface InvoiceData {
  // بيانات الفاتورة الأساسية
  companyId: string;
  clientId: string;
  intermediaryId?: string;
  paymentMethodId: string;
  templateId: number;
  
  // المبالغ والحسابات
  invoiceAmount: number;
  vatRate: number;
  vatAmount: number;
  totalAmount: number;
  
  // معلومات العمولة
  commissionType: 'لنا' | 'له';
  ourPercentage?: number;
  theirPercentage?: number;
  ourProfit?: number;
  theirAmount?: number;
  
  // بيانات إضافية
  description: string;
  notes?: string;
  dueDate?: string;
  
  // إعدادات الإرسال
  sendEmail: boolean;
  emailMessage?: string;
}

export default function CreatePDFInvoicePage() {
  const [invoiceData, setInvoiceData] = useState<Partial<InvoiceData>>({});
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const { hasPermission } = useAuth();

  // جلب الشركات
  const { data: companies } = useQuery<Company[]>({
    queryKey: ['companies'],
    queryFn: async () => {
      const response = await fetch('/api/companies', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      const result = await response.json();
      return result.data || [];
    },
  });

  // جلب العملاء
  const { data: clients } = useQuery<Client[]>({
    queryKey: ['clients'],
    queryFn: async () => {
      const response = await fetch('/api/clients', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      const result = await response.json();
      return result.data || [];
    },
  });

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

  const handleInvoiceDataChange = (newData: Partial<InvoiceData>) => {
    setInvoiceData(prev => ({ ...prev, ...newData }));
  };

  const handleSave = async (asDraft = false) => {
    setIsSaving(true);
    try {
      // منطق حفظ الفاتورة
      console.log('Saving invoice:', invoiceData, 'as draft:', asDraft);
      // API call here
    } catch (error) {
      console.error('Save error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleGeneratePDF = async () => {
    try {
      // منطق توليد PDF
      console.log('Generating PDF:', invoiceData);
      // API call here
    } catch (error) {
      console.error('PDF generation error:', error);
    }
  };

  const handleSendEmail = async () => {
    try {
      // منطق إرسال البريد
      console.log('Sending email:', invoiceData);
      // API call here
    } catch (error) {
      console.error('Email sending error:', error);
    }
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
          <h1 className="text-3xl font-bold text-gray-900">إنشاء فاتورة PDF</h1>
          <p className="text-gray-600 mt-2">إنشاء فاتورة احترافية للعملاء مع معاينة مباشرة</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setIsPreviewMode(!isPreviewMode)}
            className="flex items-center gap-2"
          >
            <Eye className="h-4 w-4" />
            {isPreviewMode ? 'إخفاء المعاينة' : 'معاينة مباشرة'}
          </Button>
        </div>
      </div>

      {/* شريط الحالة */}
      <Card className="border-l-4 border-l-blue-500">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-sm font-medium">البيانات الأساسية</span>
              </div>
              <div className="flex items-center gap-2">
                {invoiceData.invoiceAmount ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-orange-500" />
                )}
                <span className="text-sm font-medium">المبالغ والحسابات</span>
              </div>
              <div className="flex items-center gap-2">
                {invoiceData.templateId ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-orange-500" />
                )}
                <span className="text-sm font-medium">القالب</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSave(true)}
                disabled={isSaving}
              >
                <Save className="h-4 w-4 mr-2" />
                حفظ كمسودة
              </Button>
              
              <Button
                size="sm"
                onClick={handleGeneratePDF}
                disabled={!invoiceData.companyId || !invoiceData.clientId}
              >
                <Download className="h-4 w-4 mr-2" />
                توليد PDF
              </Button>
              
              {invoiceData.sendEmail && (
                <Button
                  size="sm"
                  variant="default"
                  onClick={handleSendEmail}
                  disabled={!invoiceData.companyId || !invoiceData.clientId}
                >
                  <Send className="h-4 w-4 mr-2" />
                  إرسال بريد
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* المحتوى الرئيسي */}
      <div className={`grid gap-6 ${isPreviewMode ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {/* نموذج إنشاء الفاتورة */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              بيانات الفاتورة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <InvoiceForm
              invoiceData={invoiceData}
              onChange={handleInvoiceDataChange}
              companies={companies || []}
              clients={clients || []}
              intermediaries={intermediaries || []}
            />
          </CardContent>
        </Card>

        {/* معاينة الفاتورة */}
        {isPreviewMode && (
          <Card className="h-fit sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                معاينة الفاتورة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <InvoicePreview
                invoiceData={invoiceData}
                companies={companies || []}
                clients={clients || []}
                intermediaries={intermediaries || []}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}