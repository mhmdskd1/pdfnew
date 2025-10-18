import { z } from 'zod';

// User types
export const UserRole = z.enum(['admin', 'employee']);
export type UserRole = z.infer<typeof UserRole>;

export const UserPermissions = z.array(z.enum([
  'create_invoices',
  'view_invoices', 
  'edit_invoices',
  'delete_invoices',
  'manage_clients',
  'manage_companies',
  'manage_intermediaries',
  'view_reports',
  'manage_finances',
  'manage_users',
  'system_settings'
]));
export type UserPermissions = z.infer<typeof UserPermissions>;

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: UserRole;
  permissions: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Company types
export interface Company {
  id: string;
  userId: string;
  name: string;
  address: string;
  logo?: string;
  logoPosition?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  emailInfo?: string;
  emailConfig?: {
    host: string;
    port: number;
    user: string;
    password: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface CompanyPaymentMethod {
  id: string;
  companyId: string;
  bankName: string;
  ourIban: string;
  clientId?: string;
  clientBankName?: string;
  clientAccountNumber?: string;
  accountType: 'iban' | 'swift' | 'bic';
  invoicePrefix: string;
  lastInvoiceNumber: number;
  createdAt: Date;
}

// Client types
export interface Client {
  id: string;
  userId: string;
  customerNumber?: string;
  name: string;
  address: string;
  email?: string;
  phone?: string;
  iban: string;
  vatNumber?: string;
  btwNumber?: string;
  kvkNumber?: string;
  isEuClient: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Intermediary types
export interface Intermediary {
  id: string;
  userId: string;
  name: string;
  type: 'intermediary' | 'financer';
  email?: string;
  phone?: string;
  initialBalance: number;
  currentBalance: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Invoice types
export interface PDFInvoice {
  id: string;
  userId: string;
  companyId: string;
  clientId: string;
  intermediaryId?: string;
  paymentMethodId?: string;
  invoiceNumber: string;
  templateId: number;
  invoiceAmount: number;
  vatRate: number;
  vatAmount: number;
  totalAmount: number;
  ourPercentage?: number;
  theirPercentage?: number;
  ourProfit?: number;
  theirAmount?: number;
  invoiceData?: any;
  pdfPath?: string;
  paymentStatus: 'unpaid' | 'partial' | 'paid';
  paidAmount: number;
  isEmailSent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DigitalInvoice {
  id: string;
  userId: string;
  invoiceAmount: number;
  vatRate: number;
  vatAmount: number;
  totalAmount: number;
  amountWithoutVat: number;
  distributionData: {
    mainIntermediary: {
      id: string;
      name: string;
      percentage: number;
      amount: number;
    };
    ourShare: {
      percentage: number;
      amount: number;
    };
    additionalIntermediaries: Array<{
      id: string;
      name: string;
      percentage: number;
      amount: number;
    }>;
  };
  isPaid: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Account movement types
export interface AccountMovement {
  id: string;
  userId: string;
  relatedId?: string;
  relatedType: 'pdf_invoice' | 'digital_invoice' | 'manual' | 'expense';
  accountType: 'company' | 'intermediary';
  accountId: string;
  movementType: 'credit' | 'debit';
  amount: number;
  description: string;
  balanceAfter?: number;
  createdAt: Date;
}

// Expense types
export interface Expense {
  id: string;
  userId: string;
  companyId: string;
  amount: number;
  reason: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Invoice template types
export interface InvoiceTemplate {
  id: number;
  name: string;
  nameAr: string;
  htmlTemplate: string;
  cssStyles?: string;
  isDefault: boolean;
  isCustom: boolean;
  userId?: string;
  createdAt: Date;
}

// Payment transaction types
export interface PaymentTransaction {
  id: string;
  invoiceId: string;
  amount: number;
  paymentMethod: 'bank' | 'cash';
  transactionDate: Date;
  notes?: string;
  createdAt: Date;
}

// Validation schemas
export const clientSchema = z.object({
  name: z.string().min(1, 'اسم العميل مطلوب'),
  address: z.string().min(1, 'العنوان مطلوب'),
  email: z.string().email('البريد الإلكتروني غير صحيح').optional().or(z.literal('')),
  phone: z.string().optional(),
  iban: z.string().min(1, 'رقم IBAN مطلوب'),
  vatNumber: z.string().optional(),
  btwNumber: z.string().optional(),
  kvkNumber: z.string().optional(),
  isEuClient: z.boolean().default(false),
  notes: z.string().optional(),
});

export const companySchema = z.object({
  name: z.string().min(1, 'اسم الشركة مطلوب'),
  address: z.string().min(1, 'عنوان الشركة مطلوب'),
  logo: z.string().optional(),
  emailInfo: z.string().email('البريد الإلكتروني غير صحيح').optional(),
  emailConfig: z.object({
    host: z.string(),
    port: z.number(),
    user: z.string(),
    password: z.string(),
  }).optional(),
});

export const intermediarySchema = z.object({
  name: z.string().min(1, 'اسم الوسيط مطلوب'),
  type: z.enum(['intermediary', 'financer']),
  email: z.string().email('البريد الإلكتروني غير صحيح').optional().or(z.literal('')),
  phone: z.string().optional(),
  initialBalance: z.number().default(0),
  notes: z.string().optional(),
});

export const pdfInvoiceSchema = z.object({
  companyId: z.string().min(1, 'يجب اختيار الشركة'),
  clientId: z.string().min(1, 'يجب اختيار العميل'),
  intermediaryId: z.string().optional(),
  invoiceAmount: z.number().min(0, 'مبلغ الفاتورة يجب أن يكون أكبر من صفر'),
  vatRate: z.number().min(-1).max(100, 'نسبة الضريبة غير صحيحة'),
  ourPercentage: z.number().min(0).max(100).optional(),
  theirPercentage: z.number().min(0).max(100).optional(),
  templateId: z.number().min(1).max(8),
});

export const digitalInvoiceSchema = z.object({
  invoiceAmount: z.number().min(0, 'مبلغ الفاتورة يجب أن يكون أكبر من صفر'),
  vatRate: z.number().min(0).max(100, 'نسبة الضريبة غير صحيحة'),
  distributionData: z.object({
    mainIntermediary: z.object({
      id: z.string(),
      percentage: z.number().min(0).max(100),
    }),
    ourShare: z.object({
      percentage: z.number().min(0).max(100),
    }),
    additionalIntermediaries: z.array(z.object({
      id: z.string(),
      percentage: z.number().min(0).max(100),
    })).default([]),
  }),
});

export const expenseSchema = z.object({
  companyId: z.string().min(1, 'يجب اختيار الشركة'),
  amount: z.number().min(0.01, 'مبلغ المصروف يجب أن يكون أكبر من صفر'),
  reason: z.string().min(1, 'سبب المصروف مطلوب'),
  description: z.string().optional(),
});

// Statistics types
export interface DashboardStats {
  totalInvoices: number;
  unpaidInvoices: number;
  todayInvoices: number;
  partialPaidInvoices: number;
  totalRevenue: number;
  monthlyRevenue: number;
  recentInvoices: PDFInvoice[];
}

// API response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Navigation types
export interface MenuItem {
  id: string;
  label: string;
  icon: string;
  href: string;
  permissions?: string[];
  children?: MenuItem[];
}

// Form types
export type ClientFormData = z.infer<typeof clientSchema>;
export type CompanyFormData = z.infer<typeof companySchema>;
export type IntermediaryFormData = z.infer<typeof intermediarySchema>;
export type PDFInvoiceFormData = z.infer<typeof pdfInvoiceSchema>;
export type DigitalInvoiceFormData = z.infer<typeof digitalInvoiceSchema>;
export type ExpenseFormData = z.infer<typeof expenseSchema>;