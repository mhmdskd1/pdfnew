import { z } from 'zod';

// مخطط بيانات الفاتورة الحقيقية
export const realInvoiceSchema = z.object({
  companyId: z.string().min(1, 'يجب اختيار الشركة'),
  clientId: z.string().min(1, 'يجب اختيار العميل'),
  intermediaryId: z.string().optional(),
  paymentMethodId: z.string().optional(),
  templateId: z.number().min(1).max(8, 'يجب اختيار قالب صحيح'),
  invoiceAmount: z.number().min(0.01, 'يجب إدخال مبلغ أكبر من صفر'),
  vatRate: z.union([
    z.literal(21),
    z.literal(9),
    z.literal(0),
    z.literal(-1) // فيرلخت
  ]),
  description: z.string().min(1, 'يجب إدخال وصف للخدمة'),
  ourPercentage: z.number().min(0).max(100).optional(),
  theirPercentage: z.number().min(0).max(100).optional(),
  notes: z.string().optional(),
});

export const invoiceItemSchema = z.object({
  id: z.string(),
  description: z.string().min(1, 'يجب إدخال وصف للبند'),
  quantity: z.number().min(0.01, 'يجب أن تكون الكمية أكبر من صفر'),
  unitPrice: z.number().min(0, 'يجب أن يكون السعر صفر أو أكبر'),
  vatRate: z.number().min(0).max(100, 'نسبة الضريبة يجب أن تكون بين 0 و 100'),
  total: z.number(),
});

export const profitSharingSchema = z.object({
  ourPercentage: z.number().min(0).max(100),
  theirPercentage: z.number().min(0).max(100),
  ourProfit: z.number(),
  theirAmount: z.number(),
});

export type RealInvoiceFormData = z.infer<typeof realInvoiceSchema>;
export type InvoiceItem = z.infer<typeof invoiceItemSchema>;
export type ProfitSharing = z.infer<typeof profitSharingSchema>;