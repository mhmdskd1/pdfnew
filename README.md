# 🧾 نظام إدارة الفواتير العربي الشامل

نظام متكامل وشامل لإدارة الفواتير باللغة العربية مع دعم التحقق من البيانات الهولندية (BTW/KVK) وإنشاء فواتير PDF متطورة.

## ✨ المميزات الرئيسية

### 🏢 إدارة شاملة
- **الصفحة الرئيسية**: لوحة تحكم بإحصائيات شاملة
- **الوسطاء والممولين**: إدارة الوسطاء مع أرصدة افتتاحية
- **العملاء**: إدارة العملاء مع التحقق من BTW/KVK للعملاء الأوروبيين
- **شركاتنا**: إدارة الشركات مع ربط طرق الدفع

### 📄 نظام الفواتير
- **إنشاء فواتير PDF**: 8 قوالب جاهزة مع محرر متقدم
- **إنشاء فواتير رقمية**: نظام محاسبي للفواتير المدفوعة
- **سجل الفواتير**: أرشفة وإدارة جميع الفواتير
- **معاينة مباشرة**: عرض الفواتير قبل التصدير

### 💰 النظام المالي
- **إدارة المدفوعات**: دفعات كاملة وجزئية
- **حساب القيمة المضافة**: دعم معدلات 21%, 9%, 0%, Verlicht
- **توزيع الأرباح**: نظام معقد لحساب النسب والأرباح
- **الأرصدة**: تتبع حركات الأرصدة للشركات والوسطاء

### 📊 التقارير
- **تقارير العملاء**: كشوف بالفواتير غير المدفوعة
- **تقارير الوسطاء**: كشوف حسابات مفصلة
- **تقارير الأرباح**: تحليل الأرباح بالشركات
- **تصدير Excel/PDF**: تصدير التقارير بصيغ متعددة

### 👥 إدارة المستخدمين
- **نظام صلاحيات متقدم**: 30 موظف مع صلاحيات مخصصة
- **مدير النظام**: تحكم كامل في النظام
- **الموظفين**: صلاحيات محددة حسب الحاجة

## 🛠️ التقنيات المستخدمة

### Frontend
- **Next.js 14** - إطار عمل React متطور
- **TypeScript** - لكتابة كود آمن ومنظم
- **Tailwind CSS** - للتصميم والستايلات
- **Radix UI** - مكونات UI متقدمة
- **React Hook Form** - إدارة النماذج
- **TanStack Query** - إدارة حالة الخادم
- **Zustand** - إدارة الحالة العامة

### Backend
- **Next.js API Routes** - خادم API مدمج
- **PostgreSQL** - قاعدة بيانات قوية ومتقدمة
- **Drizzle ORM** - ORM حديث وسريع
- **JWT** - نظام المصادقة والتوكن
- **bcryptjs** - تشفير كلمات المرور

### APIs الخارجية
- **VIES API** - التحقق من أرقام BTW الأوروبية (مجاني)
- **Overheid.io API** - التحقق من أرقام KVK الهولندية

### أدوات إضافية
- **Puppeteer** - إنشاء PDF
- **Nodemailer** - إرسال الإيميلات
- **XLSX** - تصدير Excel
- **React DnD** - محرر السحب والإفلات

## 🚀 التثبيت والتشغيل

### 1. متطلبات النظام
```bash
- Node.js 18+ 
- PostgreSQL 14+
- npm أو yarn
```

### 2. تحميل المشروع
```bash
git clone <repository-url>
cd invoice-management-system
```

### 3. تثبيت المكتبات
```bash
npm install
# أو
yarn install
```

### 4. إعداد قاعدة البيانات
```bash
# إنشاء قاعدة بيانات PostgreSQL
createdb invoice_system

# تشغيل الماجريشن
npm run db:push
```

### 5. إعداد المتغيرات البيئية
انسخ ملف `.env.local` وقم بتعديل القيم:

```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/invoice_system

# NextAuth
NEXTAUTH_SECRET=your-super-secret-key-here
NEXTAUTH_URL=http://localhost:3000

# APIs for Netherlands validation
OVERHEID_API_KEY=your_overheid_api_key_here
VIES_API_URL=https://ec.europa.eu/taxation_customs/vies/rest-api

# Email Configuration  
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# App Configuration
APP_NAME="نظام إدارة الفواتير"
APP_VERSION=1.0.0
```

### 6. تشغيل البذور (اختياري)
```bash
node seed.js
```

### 7. تشغيل النظام
```bash
npm run dev
# أو
yarn dev
```

الموقع سيكون متاح على: `http://localhost:3000`

## 🔑 معلومات تسجيل الدخول الافتراضية

بعد تشغيل البذور:

- **المدير**: `admin` / `admin123`
- **الموظف**: `employee` / `employee123`

## 📁 هيكل المشروع

```
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API Routes
│   │   ├── auth/              # صفحات المصادقة
│   │   └── dashboard/         # صفحات النظام الرئيسية
│   ├── components/            # مكونات React
│   │   ├── ui/               # مكونات UI الأساسية
│   │   └── forms/            # نماذج التطبيق
│   ├── hooks/                 # React Hooks مخصصة
│   ├── lib/                   # مكتبات ومساعدات
│   │   └── db/               # إعدادات قاعدة البيانات
│   └── types/                 # تعريفات TypeScript
├── drizzle/                   # ملفات Drizzle ORM
├── public/                    # الملفات العامة
└── seed.js                    # ملف البذور
```

## 🗃️ مخطط قاعدة البيانات

### الجداول الرئيسية:
- **users**: المستخدمين والموظفين
- **companies**: شركاتنا
- **company_payment_methods**: طرق الدفع للشركات
- **clients**: العملاء
- **intermediaries**: الوسطاء والممولين
- **pdf_invoices**: الفواتير الحقيقية
- **digital_invoices**: الفواتير الرقمية
- **account_movements**: حركات الأرصدة
- **payment_transactions**: معاملات الدفع
- **invoice_templates**: قوالب الفواتير

## 🔧 إعدادات إضافية

### تكوين Overheid.io API
1. سجل في [Overheid.io](https://overheid.io/)
2. احصل على API key
3. أضف المفتاح في `.env.local`

### تكوين البريد الإلكتروني
1. استخدم Gmail أو خدمة SMTP أخرى
2. أنشئ App Password لـ Gmail
3. أضف البيانات في `.env.local`

## 📈 الصلاحيات المتاحة

- `create_invoices`: إنشاء الفواتير
- `view_invoices`: عرض الفواتير
- `edit_invoices`: تعديل الفواتير
- `delete_invoices`: حذف الفواتير
- `manage_clients`: إدارة العملاء
- `manage_companies`: إدارة الشركات
- `manage_intermediaries`: إدارة الوسطاء
- `view_reports`: عرض التقارير
- `manage_finances`: إدارة المالية
- `manage_users`: إدارة المستخدمين
- `system_settings`: إعدادات النظام

## 🎨 قوالب الفواتير

النظام يدعم 8 قوالب افتراضية:
1. القالب الكلاسيكي
2. القالب العصري
3. القالب المهني
4. القالب البسيط
5. القالب الأنيق
6. القالب الملون
7. القالب المتقدم
8. القالب المخصص

### محرر القوالب
- سحب وإفلات العناصر
- تعديل الخطوط والألوان
- تخصيص موقع الشعار
- حفظ قوالب مخصصة

## 📊 نظام الحسابات

### حساب القيمة المضافة
```typescript
// مثال على حساب VAT
if (vatRate === 21) {
  amountWithoutVat = totalAmount / 1.21;
  vatAmount = totalAmount - amountWithoutVat;
  ourProfit = (amountWithoutVat * ourPercentage) / 100;
  theirAmount = amountWithoutVat - ourProfit;
}
```

### حالات الدفع
- **Bank**: الدفع عبر البنك - تنزل النسب والأرباح في الأرصدة
- **Cash**: الدفع نقداً - الوسيط يستلم المبلغ مباشرة

## 🛡️ الأمان

- تشفير كلمات المرور بـ bcryptjs
- JWT tokens للمصادقة
- التحقق من الصلاحيات على مستوى API
- حماية من SQL Injection عبر Drizzle ORM
- التحقق من صحة البيانات بـ Zod

## 🚀 الإنتاج

### متطلبات الخادم
- Node.js 18+
- PostgreSQL
- SSL Certificate
- العكس النسبي (Reverse Proxy) مثل Nginx

### متغيرات البيئة للإنتاج
```env
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@host:5432/dbname
NEXTAUTH_URL=https://yourdomain.com
```

### النشر
```bash
npm run build
npm start
```

## 🔄 التحديثات المستقبلية

- [ ] دعم العملات المتعددة
- [ ] تكامل مع أنظمة محاسبة خارجية
- [ ] تطبيق موبايل
- [ ] API للتكامل مع أنظمة أخرى
- [ ] نظام النسخ الاحتياطي التلقائي
- [ ] إشعارات في الوقت الفعلي

## 🤝 المساهمة

نرحب بالمساهمات! يرجى:
1. عمل Fork للمشروع
2. إنشاء فرع جديد للميزة
3. إجراء التعديلات
4. إرسال Pull Request

## 📞 الدعم

للدعم التقني أو الاستفسارات:
- البريد الإلكتروني: support@invoice-system.com
- التوثيق: [docs.invoice-system.com](https://docs.invoice-system.com)

## 📄 الترخيص

هذا المشروع مرخص تحت رخصة MIT - راجع ملف [LICENSE](LICENSE) للتفاصيل.

---

**تم تطوير هذا النظام باللغة العربية لخدمة المجتمع العربي والشركات الناطقة بالعربية في أوروبا وحول العالم.**#   p d f n e w  
 