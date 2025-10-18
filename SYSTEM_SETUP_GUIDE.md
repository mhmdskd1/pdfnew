# 🚀 دليل التشغيل والتطوير - نظام التقارير والإعدادات

## 📋 متطلبات النظام

### 🔧 التقنيات المستخدمة:
- **Next.js 14** - إطار العمل الأساسي
- **React 18** - مكتبة الواجهات
- **TypeScript** - لغة البرمجة
- **Tailwind CSS** - تنسيق الواجهات
- **Zustand** - إدارة الحالة العامة
- **React Hook Form** - إدارة النماذج
- **Zod** - التحقق من البيانات
- **Drizzle ORM** - التعامل مع قاعدة البيانات
- **PostgreSQL** - قاعدة البيانات
- **Lucide React** - الأيقونات

### 📦 مكتبات إضافية مطلوبة للتطوير الكامل:

```bash
# مكتبات تصدير التقارير
npm install exceljs puppeteer @types/puppeteer

# مكتبات الأمان والتشفير
npm install bcryptjs jsonwebtoken @types/bcryptjs @types/jsonwebtoken

# مكتبات التاريخ والوقت
npm install date-fns

# مكتبات رفع الملفات
npm install multer @types/multer

# مكتبات البريد الإلكتروني
npm install nodemailer @types/nodemailer

# مكتبات الإحصائيات والرسوم البيانية (اختيارية)
npm install recharts chart.js react-chartjs-2
```

## 🗄️ إعداد قاعدة البيانات

### 1. إنشاء الجداول الجديدة:

```sql
-- جدول سجل التقارير
CREATE TABLE report_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    report_type VARCHAR(100) NOT NULL,
    report_name VARCHAR(255) NOT NULL,
    filters JSONB,
    export_format VARCHAR(20) NOT NULL,
    file_path TEXT,
    file_size INTEGER,
    created_at TIMESTAMP DEFAULT NOW()
);

-- جدول سجل أنشطة المستخدمين
CREATE TABLE user_activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,
    target_type VARCHAR(50),
    target_id UUID,
    details JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- جدول جلسات المستخدمين
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) UNIQUE NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    last_activity TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- جدول إعدادات النظام
CREATE TABLE system_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value JSONB,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    is_editable BOOLEAN DEFAULT TRUE,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- جدول الإشعارات
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    related_type VARCHAR(50),
    related_id UUID,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- جدول العمليات المالية التفصيلية
CREATE TABLE financial_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    related_type VARCHAR(50) NOT NULL,
    related_id UUID,
    transaction_type VARCHAR(20) NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'EUR',
    vat_rate DECIMAL(5,2),
    vat_amount DECIMAL(15,2),
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    status VARCHAR(20) DEFAULT 'completed',
    processed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### 2. إنشاء حساب المدير العام الأولي:

```sql
-- إنشاء المدير العام (كلمة المرور: admin123)
INSERT INTO users (username, email, password, full_name, role, permissions, is_active) VALUES 
('admin', 'admin@company.nl', '$2b$12$hash_of_admin123', 'مدير النظام العام', 'admin', 
'["create_invoices","view_invoices","manage_clients","manage_companies","manage_intermediaries","view_reports","manage_finances","system_settings"]'::jsonb, 
true);
```

## 🛠️ إعداد متغيرات البيئة

```env
# قاعدة البيانات
DATABASE_URL="postgresql://username:password@localhost:5432/invoice_system"

# أمان التطبيق
JWT_SECRET="your_super_secret_jwt_key_here_min_32_chars"
ENCRYPTION_KEY="your_encryption_key_for_sensitive_data"

# إعدادات الجلسات
SESSION_TIMEOUT_HOURS=24
MAX_SESSIONS_PER_USER=5

# إعدادات التقارير
REPORTS_STORAGE_PATH="/app/storage/reports"
MAX_REPORT_SIZE_MB=50

# إعدادات البريد الإلكتروني
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="noreply@company.nl"
SMTP_PASS="your_app_password"

# إعدادات الملفات
MAX_UPLOAD_SIZE_MB=10
ALLOWED_FILE_TYPES="jpg,jpeg,png,pdf"

# إعدادات الأمان
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW_MS=900000
PASSWORD_MIN_LENGTH=8
```

## 🔐 إعدادات الأمان

### 1. تشفير كلمات المرور:

```typescript
import bcrypt from 'bcryptjs';

const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return await bcrypt.compare(password, hash);
};
```

### 2. إنشاء وإدارة JWT Tokens:

```typescript
import jwt from 'jsonwebtoken';

const generateToken = (userId: string, role: string): string => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET!,
    { expiresIn: '24h' }
  );
};

const verifyToken = (token: string) => {
  return jwt.verify(token, process.env.JWT_SECRET!);
};
```

## 📊 تطوير التقارير الحقيقية

### 1. تصدير Excel باستخدام ExcelJS:

```typescript
import ExcelJS from 'exceljs';

const generateExcelReport = async (data: any[], reportType: string) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('التقرير');

  // إعداد العناوين
  worksheet.columns = [
    { header: 'التاريخ', key: 'date', width: 15 },
    { header: 'الوصف', key: 'description', width: 30 },
    { header: 'المبلغ', key: 'amount', width: 15 },
  ];

  // إضافة البيانات
  data.forEach(row => {
    worksheet.addRow(row);
  });

  // تنسيق الجدول
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE6F3FF' }
  };

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};
```

### 2. تصدير PDF باستخدام Puppeteer:

```typescript
import puppeteer from 'puppeteer';

const generatePDFReport = async (htmlContent: string) => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
  
  const pdf = await page.pdf({
    format: 'A4',
    printBackground: true,
    margin: {
      top: '20mm',
      right: '20mm',
      bottom: '20mm',
      left: '20mm'
    }
  });

  await browser.close();
  return pdf;
};
```

## 🚀 تشغيل النظام

### 1. التطوير:

```bash
# تثبيت التبعيات
npm install

# تشغيل خادم التطوير
npm run dev

# فتح المتصفح على
http://localhost:3000
```

### 2. الإنتاج:

```bash
# بناء التطبيق
npm run build

# تشغيل الإنتاج
npm start
```

## 🧪 اختبار النظام

### 1. بيانات اختبار للتقارير:

```sql
-- إدخال بيانات تجريبية للفواتير غير المدفوعة
INSERT INTO pdf_invoices (user_id, company_id, client_id, invoice_number, invoice_amount, vat_rate, total_amount, payment_status, created_at) VALUES
('user_id_here', 'company_id_here', 'client_id_here', 'INV-2024-001', 15000, 21, 18150, 'unpaid', NOW() - INTERVAL '30 days'),
('user_id_here', 'company_id_here', 'client_id_here', 'INV-2024-002', 8500, 21, 10285, 'unpaid', NOW() - INTERVAL '15 days');

-- إدخال بيانات تجريبية للعمليات المالية
INSERT INTO financial_transactions (user_id, company_id, related_type, transaction_type, amount, description, category, created_at) VALUES
('user_id_here', 'company_id_here', 'invoice', 'credit', 15000, 'خدمات استشارية', 'استشارات تقنية', NOW() - INTERVAL '30 days'),
('user_id_here', 'company_id_here', 'expense', 'debit', -8500, 'مصاريف مكتب', 'مصاريف إدارية', NOW() - INTERVAL '20 days');
```

### 2. اختبار الصلاحيات:

```bash
# إنشاء موظف اختبار
curl -X POST http://localhost:3000/api/settings/employees \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "full_name": "موظف اختبار",
    "email": "test@company.nl",
    "password": "testpass123",
    "role": "employee",
    "permissions": ["view_reports", "create_invoices"]
  }'
```

## 📈 مراقبة الأداء

### 1. سجل الأنشطة:

```typescript
// تسجيل نشاط المستخدم
const logUserActivity = async (userId: string, action: string, details: any) => {
  await db.insert(userActivityLogs).values({
    userId,
    action,
    details,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });
};
```

### 2. مراقبة استخدام التقارير:

```typescript
// تسجيل إنشاء تقرير
const logReportGeneration = async (userId: string, reportType: string, filters: any) => {
  await db.insert(reportLogs).values({
    userId,
    reportType,
    reportName: `تقرير ${reportType}`,
    filters,
    exportFormat: 'pdf'
  });
};
```

## 🔄 التحديثات المستقبلية

### خطة التطوير القادمة:
1. **إضافة الرسوم البيانية للتقارير**
2. **نظام إشعارات متقدم**
3. **تطبيق جوال مصاحب**
4. **تقارير تفاعلية بالذكاء الاصطناعي**
5. **نظام النسخ الاحتياطي التلقائي**

---

## 📞 الدعم التقني

للاستفسارات والدعم التقني، يرجى مراجعة:
- **ملف الوثائق:** `REPORTS_AND_SETTINGS_SYSTEM_README.md`
- **رمز المشروع:** جميع الملفات محدثة ومُوثقة
- **قاعدة البيانات:** `src/lib/db/enhanced-schema.ts`

**النظام جاهز للاستخدام والتطوير! 🎉**