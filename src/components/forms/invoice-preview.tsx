'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Building2, 
  Users,
  FileText,
  Calendar,
  Mail,
  Phone,
  MapPin,
  CreditCard
} from 'lucide-react';
import type { Company, Client, Intermediary } from '@/types';

interface InvoicePreviewProps {
  invoiceData: any;
  companies: Company[];
  clients: Client[];
  intermediaries: Intermediary[];
}

export function InvoicePreview({ invoiceData, companies, clients, intermediaries }: InvoicePreviewProps) {
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [selectedIntermediary, setSelectedIntermediary] = useState<Intermediary | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState<string>('');

  useEffect(() => {
    if (invoiceData.companyId) {
      const company = companies.find(c => c.id === invoiceData.companyId);
      setSelectedCompany(company || null);
    }
  }, [invoiceData.companyId, companies]);

  useEffect(() => {
    if (invoiceData.clientId) {
      const client = clients.find(c => c.id === invoiceData.clientId);
      setSelectedClient(client || null);
    }
  }, [invoiceData.clientId, clients]);

  useEffect(() => {
    if (invoiceData.intermediaryId) {
      const intermediary = intermediaries.find(i => i.id === invoiceData.intermediaryId);
      setSelectedIntermediary(intermediary || null);
    } else {
      setSelectedIntermediary(null);
    }
  }, [invoiceData.intermediaryId, intermediaries]);

  // توليد رقم الفاتورة المؤقت
  useEffect(() => {
    if (selectedCompany && invoiceData.paymentMethodId) {
      const paymentMethod = selectedCompany.paymentMethods?.find((pm: any) => pm.id === invoiceData.paymentMethodId);
      if (paymentMethod) {
        const nextNumber = (paymentMethod.lastInvoiceNumber || 0) + 1;
        setInvoiceNumber(`${paymentMethod.invoicePrefix}-${nextNumber.toString().padStart(4, '0')}`);
      }
    }
  }, [selectedCompany, invoiceData.paymentMethodId]);

  const formatCurrency = (amount: number) => {
    return `€${amount.toFixed(2)}`;
  };

  const formatDate = (date?: string) => {
    if (!date) return new Date().toLocaleDateString('ar-SA');
    return new Date(date).toLocaleDateString('ar-SA');
  };

  const getVatLabel = (vatRate: number) => {
    if (vatRate === -1) return 'VAT Verlicht (9%)';
    if (vatRate === 0) return 'بدون ضريبة (0%)';
    return `${vatRate}%`;
  };

  if (!selectedCompany || !selectedClient) {
    return (
      <div className="text-center py-8 text-gray-500">
        <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p>اختر الشركة والعميل لمعاينة الفاتورة</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white border rounded-lg overflow-hidden" style={{ minHeight: '842px' }}>
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            {selectedCompany.logo && (
              <img 
                src={selectedCompany.logo} 
                alt={selectedCompany.name}
                className="h-16 w-16 object-cover rounded"
              />
            )}
            <div>
              <h1 className="text-2xl font-bold">{selectedCompany.name}</h1>
              <p className="text-blue-100 mt-1">{selectedCompany.address}</p>
              {selectedCompany.emailInfo && (
                <p className="text-blue-100 text-sm">{selectedCompany.emailInfo}</p>
              )}
            </div>
          </div>
          
          <div className="text-left">
            <h2 className="text-3xl font-bold">فاتورة</h2>
            <p className="text-blue-100">INVOICE</p>
          </div>
        </div>
      </div>

      {/* Invoice Info */}
      <div className="p-6 border-b">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              معلومات الفاتورة
            </h3>
            <div className="space-y-1 text-sm">
              <p><span className="text-gray-600">رقم الفاتورة:</span> <span className="font-medium">{invoiceNumber || 'سيتم توليده تلقائياً'}</span></p>
              <p><span className="text-gray-600">تاريخ الإصدار:</span> <span className="font-medium">{formatDate()}</span></p>
              {invoiceData.dueDate && (
                <p><span className="text-gray-600">تاريخ الاستحقاق:</span> <span className="font-medium">{formatDate(invoiceData.dueDate)}</span></p>
              )}
              <p><span className="text-gray-600">القالب:</span> <span className="font-medium">القالب رقم {invoiceData.templateId || 1}</span></p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Users className="h-4 w-4" />
              معلومات العميل
            </h3>
            <div className="space-y-1 text-sm">
              <p className="font-medium">{selectedClient.name}</p>
              <div className="flex items-start gap-1">
                <MapPin className="h-3 w-3 mt-1 text-gray-400" />
                <span className="text-gray-600">{selectedClient.address}</span>
              </div>
              {selectedClient.email && (
                <div className="flex items-center gap-1">
                  <Mail className="h-3 w-3 text-gray-400" />
                  <span className="text-gray-600">{selectedClient.email}</span>
                </div>
              )}
              {selectedClient.phone && (
                <div className="flex items-center gap-1">
                  <Phone className="h-3 w-3 text-gray-400" />
                  <span className="text-gray-600">{selectedClient.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-2 mt-2">
                {selectedClient.isEuClient && (
                  <Badge variant="secondary">عميل أوروبي</Badge>
                )}
                {selectedClient.vatNumber && (
                  <Badge variant="outline">VAT: {selectedClient.vatNumber}</Badge>
                )}
              </div>
            </div>
          </div>

          {selectedIntermediary && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">معلومات الوسيط</h3>
              <div className="space-y-1 text-sm">
                <p className="font-medium">{selectedIntermediary.name}</p>
                <Badge variant={selectedIntermediary.type === 'intermediary' ? 'default' : 'secondary'}>
                  {selectedIntermediary.type === 'intermediary' ? 'وسيط' : 'ممول'}
                </Badge>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Invoice Items */}
      <div className="p-6">
        <h3 className="font-semibold text-gray-900 mb-4">تفاصيل الفاتورة</h3>
        
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-900">الوصف</th>
                <th className="px-4 py-3 text-center text-sm font-medium text-gray-900">المبلغ</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t">
                <td className="px-4 py-3">
                  <div className="text-sm">
                    <p className="font-medium text-gray-900">
                      {invoiceData.description || 'وصف الخدمة أو المنتج'}
                    </p>
                    {invoiceData.notes && (
                      <p className="text-gray-600 mt-1">{invoiceData.notes}</p>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className="font-medium">
                    {formatCurrency(invoiceData.invoiceAmount || 0)}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Calculations */}
        <div className="mt-6 max-w-xs mr-auto">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">المبلغ الأساسي:</span>
              <span className="font-medium">{formatCurrency(invoiceData.invoiceAmount || 0)}</span>
            </div>
            
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">
                ضريبة VAT ({getVatLabel(invoiceData.vatRate || 21)}):
              </span>
              <span className="font-medium">{formatCurrency(invoiceData.vatAmount || 0)}</span>
            </div>
            
            <Separator />
            
            <div className="flex justify-between font-bold text-lg">
              <span>المبلغ الإجمالي:</span>
              <span className="text-green-600">{formatCurrency(invoiceData.totalAmount || 0)}</span>
            </div>
          </div>
        </div>

        {/* Commission Info */}
        {(invoiceData.ourProfit > 0 || invoiceData.theirAmount > 0) && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">تفاصيل العمولة</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">نصيبنا:</span>
                <span className="font-medium text-green-600 mr-2">
                  {formatCurrency(invoiceData.ourProfit || 0)}
                </span>
              </div>
              <div>
                <span className="text-gray-600">نصيبهم:</span>
                <span className="font-medium text-blue-600 mr-2">
                  {formatCurrency(invoiceData.theirAmount || 0)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Payment Method */}
        {selectedCompany.paymentMethods && invoiceData.paymentMethodId && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              معلومات الدفع
            </h4>
            {(() => {
              const paymentMethod = selectedCompany.paymentMethods.find((pm: any) => pm.id === invoiceData.paymentMethodId);
              if (paymentMethod) {
                return (
                  <div className="text-sm space-y-1">
                    <p><span className="text-gray-600">البنك:</span> <span className="font-medium">{paymentMethod.bankName}</span></p>
                    <p><span className="text-gray-600">رقم IBAN:</span> <span className="font-mono">{paymentMethod.ourIban}</span></p>
                  </div>
                );
              }
              return null;
            })()}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t bg-gray-50 p-4 text-center text-sm text-gray-600">
        <p>شكراً لتعاملكم معنا • Thank you for your business</p>
        {invoiceData.sendEmail && (
          <p className="mt-1 text-blue-600">سيتم إرسال نسخة من هذه الفاتورة بالبريد الإلكتروني</p>
        )}
      </div>
    </div>
  );
}