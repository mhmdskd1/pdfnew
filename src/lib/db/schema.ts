import { pgTable, serial, varchar, text, timestamp, boolean, integer, decimal, jsonb, uuid } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users table - نظام المستخدمين والموظفين
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  username: varchar('username', { length: 100 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  fullName: varchar('full_name', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).notNull().default('employee'), // admin, employee
  permissions: jsonb('permissions').$type<string[]>().default([]),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Companies table - شركاتنا
export const companies = pgTable('companies', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  address: text('address').notNull(),
  logo: text('logo'), // base64 أو مسار الملف
  logoPosition: jsonb('logo_position').$type<{x: number, y: number, width: number, height: number}>(),
  emailInfo: varchar('email_info', { length: 255 }), // ايميل الشركة
  emailConfig: jsonb('email_config').$type<{
    host: string;
    port: number;
    user: string;
    password: string;
  }>(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Payment methods for companies - طرق الدفع للشركات
export const companyPaymentMethods = pgTable('company_payment_methods', {
  id: uuid('id').defaultRandom().primaryKey(),
  companyId: uuid('company_id').notNull().references(() => companies.id, { onDelete: 'cascade' }),
  bankName: varchar('bank_name', { length: 255 }).notNull(),
  ourIban: varchar('our_iban', { length: 50 }).notNull(),
  clientId: uuid('client_id').references(() => clients.id, { onDelete: 'set null' }),
  clientBankName: varchar('client_bank_name', { length: 255 }),
  clientAccountNumber: varchar('client_account_number', { length: 100 }),
  accountType: varchar('account_type', { length: 20 }).default('iban'), // iban, swift, bic
  invoicePrefix: varchar('invoice_prefix', { length: 20 }).notNull(), // بادئة رقم الفاتورة
  lastInvoiceNumber: integer('last_invoice_number').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Clients table - العملاء
export const clients = pgTable('clients', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  customerNumber: varchar('customer_number', { length: 50 }),
  name: varchar('name', { length: 255 }).notNull(),
  address: text('address').notNull(),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  iban: varchar('iban', { length: 50 }).notNull(),
  vatNumber: varchar('vat_number', { length: 50 }),
  btwNumber: varchar('btw_number', { length: 50 }),
  kvkNumber: varchar('kvk_number', { length: 50 }),
  isEuClient: boolean('is_eu_client').default(false),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Intermediaries table - الوسطاء والممولين
export const intermediaries = pgTable('intermediaries', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  type: varchar('type', { length: 50 }).notNull(), // intermediary, financer
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  initialBalance: decimal('initial_balance', { precision: 10, scale: 2 }).default('0'),
  currentBalance: decimal('current_balance', { precision: 10, scale: 2 }).default('0'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// PDF Invoices table - الفواتير الحقيقية PDF
export const pdfInvoices = pgTable('pdf_invoices', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  companyId: uuid('company_id').notNull().references(() => companies.id, { onDelete: 'cascade' }),
  clientId: uuid('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  intermediaryId: uuid('intermediary_id').references(() => intermediaries.id, { onDelete: 'set null' }),
  paymentMethodId: uuid('payment_method_id').references(() => companyPaymentMethods.id, { onDelete: 'set null' }),
  invoiceNumber: varchar('invoice_number', { length: 100 }).notNull(),
  templateId: integer('template_id').default(1), // 1-8 قوالب
  invoiceAmount: decimal('invoice_amount', { precision: 10, scale: 2 }).notNull(),
  vatRate: decimal('vat_rate', { precision: 5, scale: 2 }).notNull(), // 21, 9, 0, -1 (verlicht)
  vatAmount: decimal('vat_amount', { precision: 10, scale: 2 }).notNull(),
  totalAmount: decimal('total_amount', { precision: 10, scale: 2 }).notNull(),
  ourPercentage: decimal('our_percentage', { precision: 5, scale: 2 }), // نسبتنا
  theirPercentage: decimal('their_percentage', { precision: 5, scale: 2 }), // نسبتهم
  ourProfit: decimal('our_profit', { precision: 10, scale: 2 }),
  theirAmount: decimal('their_amount', { precision: 10, scale: 2 }),
  invoiceData: jsonb('invoice_data').$type<any>(), // بيانات الفاتورة الكاملة
  pdfPath: text('pdf_path'),
  paymentStatus: varchar('payment_status', { length: 20 }).default('unpaid'), // unpaid, partial, paid
  paidAmount: decimal('paid_amount', { precision: 10, scale: 2 }).default('0'),
  isEmailSent: boolean('is_email_sent').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Digital Invoices table - الفواتير الرقمية
export const digitalInvoices = pgTable('digital_invoices', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  invoiceAmount: decimal('invoice_amount', { precision: 10, scale: 2 }).notNull(),
  vatRate: decimal('vat_rate', { precision: 5, scale: 2 }).notNull(),
  vatAmount: decimal('vat_amount', { precision: 10, scale: 2 }).notNull(),
  totalAmount: decimal('total_amount', { precision: 10, scale: 2 }).notNull(),
  amountWithoutVat: decimal('amount_without_vat', { precision: 10, scale: 2 }).notNull(),
  distributionData: jsonb('distribution_data').$type<{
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
  }>(),
  isPaid: boolean('is_paid').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Account movements table - حركات الأرصدة
export const accountMovements = pgTable('account_movements', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  relatedId: uuid('related_id'), // ID الفاتورة أو المعاملة المرتبطة
  relatedType: varchar('related_type', { length: 50 }).notNull(), // pdf_invoice, digital_invoice, manual
  accountType: varchar('account_type', { length: 50 }).notNull(), // company, intermediary
  accountId: uuid('account_id').notNull(), // ID الشركة أو الوسيط
  movementType: varchar('movement_type', { length: 20 }).notNull(), // credit, debit
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  description: text('description').notNull(),
  balanceAfter: decimal('balance_after', { precision: 10, scale: 2 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Invoice templates table - قوالب الفواتير
export const invoiceTemplates = pgTable('invoice_templates', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  nameAr: varchar('name_ar', { length: 255 }).notNull(),
  htmlTemplate: text('html_template').notNull(),
  cssStyles: text('css_styles'),
  isDefault: boolean('is_default').default(false),
  isCustom: boolean('is_custom').default(false),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Payment transactions table - معاملات الدفع
export const paymentTransactions = pgTable('payment_transactions', {
  id: uuid('id').defaultRandom().primaryKey(),
  invoiceId: uuid('invoice_id').notNull().references(() => pdfInvoices.id, { onDelete: 'cascade' }),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar('payment_method', { length: 50 }).notNull(), // bank, cash
  paymentType: varchar('payment_type', { length: 20 }).notNull().default('bank'), // bank, cash - الحقل الجديد
  transactionDate: timestamp('transaction_date').defaultNow().notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// System settings table - إعدادات النظام
export const systemSettings = pgTable('system_settings', {
  id: serial('id').primaryKey(),
  key: varchar('key', { length: 100 }).notNull().unique(),
  value: text('value'),
  description: text('description'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Expenses table - جدول المصاريف
export const expenses = pgTable('expenses', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  companyId: uuid('company_id').notNull().references(() => companies.id, { onDelete: 'cascade' }),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  reason: varchar('reason', { length: 255 }).notNull(), // سبب المصروف
  description: text('description'), // تفاصيل إضافية
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  companies: many(companies),
  clients: many(clients),
  intermediaries: many(intermediaries),
  pdfInvoices: many(pdfInvoices),
  digitalInvoices: many(digitalInvoices),
  accountMovements: many(accountMovements),
  expenses: many(expenses),
}));

export const companiesRelations = relations(companies, ({ one, many }) => ({
  user: one(users, {
    fields: [companies.userId],
    references: [users.id],
  }),
  paymentMethods: many(companyPaymentMethods),
  pdfInvoices: many(pdfInvoices),
  expenses: many(expenses),
}));

export const clientsRelations = relations(clients, ({ one, many }) => ({
  user: one(users, {
    fields: [clients.userId],
    references: [users.id],
  }),
  pdfInvoices: many(pdfInvoices),
  paymentMethods: many(companyPaymentMethods),
}));

export const intermediariesRelations = relations(intermediaries, ({ one, many }) => ({
  user: one(users, {
    fields: [intermediaries.userId],
    references: [users.id],
  }),
  pdfInvoices: many(pdfInvoices),
}));

export const pdfInvoicesRelations = relations(pdfInvoices, ({ one, many }) => ({
  user: one(users, {
    fields: [pdfInvoices.userId],
    references: [users.id],
  }),
  company: one(companies, {
    fields: [pdfInvoices.companyId],
    references: [companies.id],
  }),
  client: one(clients, {
    fields: [pdfInvoices.clientId],
    references: [clients.id],
  }),
  intermediary: one(intermediaries, {
    fields: [pdfInvoices.intermediaryId],
    references: [intermediaries.id],
  }),
  paymentMethod: one(companyPaymentMethods, {
    fields: [pdfInvoices.paymentMethodId],
    references: [companyPaymentMethods.id],
  }),
  transactions: many(paymentTransactions),
}));

export const digitalInvoicesRelations = relations(digitalInvoices, ({ one }) => ({
  user: one(users, {
    fields: [digitalInvoices.userId],
    references: [users.id],
  }),
}));

export const paymentTransactionsRelations = relations(paymentTransactions, ({ one }) => ({
  invoice: one(pdfInvoices, {
    fields: [paymentTransactions.invoiceId],
    references: [pdfInvoices.id],
  }),
}));

export const companyPaymentMethodsRelations = relations(companyPaymentMethods, ({ one, many }) => ({
  company: one(companies, {
    fields: [companyPaymentMethods.companyId],
    references: [companies.id],
  }),
  client: one(clients, {
    fields: [companyPaymentMethods.clientId],
    references: [clients.id],
  }),
  pdfInvoices: many(pdfInvoices),
}));

export const expensesRelations = relations(expenses, ({ one }) => ({
  user: one(users, {
    fields: [expenses.userId],
    references: [users.id],
  }),
  company: one(companies, {
    fields: [expenses.companyId],
    references: [companies.id],
  }),
}));