import { pgTable, uuid, varchar, text, timestamp, boolean, integer, decimal, jsonb } from 'drizzle-orm/pg-core';
import { users, companies, clients, intermediaries } from './schema';

// جدول سجل التقارير المُنشأة
export const reportLogs = pgTable('report_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  reportType: varchar('report_type', { length: 100 }).notNull(), // unpaid_invoices, entity_report, company_profits
  reportName: varchar('report_name', { length: 255 }).notNull(),
  filters: jsonb('filters').$type<{
    start_date?: string;
    end_date?: string;
    entity_id?: string;
    entity_type?: string;
    status_filter?: string;
    [key: string]: any;
  }>(),
  exportFormat: varchar('export_format', { length: 20 }).notNull(), // excel, pdf
  filePath: text('file_path'), // مسار الملف المُصدر
  fileSize: integer('file_size'), // حجم الملف بالبايت
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// جدول تسجيل أنشطة الموظفين (Audit Log)
export const userActivityLogs = pgTable('user_activity_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  action: varchar('action', { length: 100 }).notNull(), // login, logout, create_report, create_employee, etc.
  targetType: varchar('target_type', { length: 50 }), // employee, report, invoice, client, etc.
  targetId: uuid('target_id'), // معرف الكائن المستهدف
  details: jsonb('details').$type<{
    description?: string;
    changes?: any;
    old_values?: any;
    new_values?: any;
    [key: string]: any;
  }>(),
  ipAddress: varchar('ip_address', { length: 45 }), // IPv4/IPv6
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// جدول حفظ جلسات المستخدمين
export const userSessions = pgTable('user_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: varchar('token', { length: 500 }).notNull().unique(),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
  lastActivity: timestamp('last_activity').defaultNow().notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// جدول إعدادات النظام العامة
export const systemSettings = pgTable('system_settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  settingKey: varchar('setting_key', { length: 100 }).notNull().unique(),
  settingValue: jsonb('setting_value'),
  description: text('description'),
  category: varchar('category', { length: 50 }).notNull(), // security, reports, notifications, etc.
  isEditable: boolean('is_editable').default(true),
  updatedBy: uuid('updated_by').references(() => users.id),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// جدول الإشعارات للموظفين
export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: varchar('type', { length: 50 }).notNull(), // info, warning, error, success
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  relatedType: varchar('related_type', { length: 50 }), // invoice, report, employee, etc.
  relatedId: uuid('related_id'),
  isRead: boolean('is_read').default(false),
  readAt: timestamp('read_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// جدول العمليات المالية التفصيلية للتقارير
export const financialTransactions = pgTable('financial_transactions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  companyId: uuid('company_id').references(() => companies.id, { onDelete: 'cascade' }),
  relatedType: varchar('related_type', { length: 50 }).notNull(), // invoice, payment, commission, profit_share, expense
  relatedId: uuid('related_id'), // معرف الفاتورة أو العملية المرتبطة
  transactionType: varchar('transaction_type', { length: 20 }).notNull(), // debit, credit
  amount: decimal('amount', { precision: 15, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 3 }).default('EUR'),
  vatRate: decimal('vat_rate', { precision: 5, scale: 2 }),
  vatAmount: decimal('vat_amount', { precision: 15, scale: 2 }),
  description: text('description').notNull(),
  category: varchar('category', { length: 100 }).notNull(), // استشارات, تطوير, رواتب, مصاريف إدارية, etc.
  status: varchar('status', { length: 20 }).default('completed'), // pending, completed, cancelled
  processedAt: timestamp('processed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// علاقات الجداول الجديدة
export const reportLogsRelations = {
  user: {
    relationName: 'user_reports',
    table: users,
    fields: [reportLogs.userId],
    references: [users.id]
  }
};

export const userActivityLogsRelations = {
  user: {
    relationName: 'user_activities',
    table: users,
    fields: [userActivityLogs.userId],
    references: [users.id]
  }
};

export const userSessionsRelations = {
  user: {
    relationName: 'user_sessions',
    table: users,
    fields: [userSessions.userId],
    references: [users.id]
  }
};

export const systemSettingsRelations = {
  updatedByUser: {
    relationName: 'system_settings_updated_by',
    table: users,
    fields: [systemSettings.updatedBy],
    references: [users.id]
  }
};

export const notificationsRelations = {
  user: {
    relationName: 'user_notifications',
    table: users,
    fields: [notifications.userId],
    references: [users.id]
  }
};

export const financialTransactionsRelations = {
  user: {
    relationName: 'user_financial_transactions',
    table: users,
    fields: [financialTransactions.userId],
    references: [users.id]
  },
  company: {
    relationName: 'company_financial_transactions',
    table: companies,
    fields: [financialTransactions.companyId],
    references: [companies.id]
  }
};

// أنواع البيانات المصدرة
export type ReportLog = typeof reportLogs.$inferSelect;
export type UserActivityLog = typeof userActivityLogs.$inferSelect;
export type UserSession = typeof userSessions.$inferSelect;
export type SystemSetting = typeof systemSettings.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type FinancialTransaction = typeof financialTransactions.$inferSelect;

export type NewReportLog = typeof reportLogs.$inferInsert;
export type NewUserActivityLog = typeof userActivityLogs.$inferInsert;
export type NewUserSession = typeof userSessions.$inferInsert;
export type NewSystemSetting = typeof systemSettings.$inferInsert;
export type NewNotification = typeof notifications.$inferInsert;
export type NewFinancialTransaction = typeof financialTransactions.$inferInsert;