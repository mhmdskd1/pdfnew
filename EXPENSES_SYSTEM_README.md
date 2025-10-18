# نظام إدارة المصاريف

## نظرة عامة
نظام شامل لإدارة مصاريف الشركات مع إمكانيات التتبع والتقارير المفصلة.

## المميزات الرئيسية

### ✨ إدارة المصاريف
- **إضافة مصاريف جديدة**: تسجيل مصاريف الشركات مع تفاصيل كاملة
- **تحديد الشركة**: ربط كل مصروف بشركة محددة
- **تتبع الأسباب**: تسجيل سبب كل مصروف مع تفاصيل إضافية
- **الخصم التلقائي**: خصم المصروف من رصيد صندوق الشركة المحدد

### 📊 التقارير والإحصائيات
- **إجمالي المصاريف**: عرض المجموع الكلي لجميع المصاريف
- **ملخص حسب الشركة**: تقرير مفصل لمصاريف كل شركة
- **إحصائيات متقدمة**: عدد المصاريف ومتوسط المصروف
- **تصدير التقارير**: تصدير بيانات المصاريف كملفات CSV

### 🔍 التصفية والبحث
- **التصفية حسب الشركة**: عرض مصاريف شركة محددة
- **التصفية حسب التاريخ**: تحديد فترة زمنية للمصاريف
- **البحث المتقدم**: دمج عدة معايير للبحث
- **التصفح بالصفحات**: عرض البيانات بشكل مرتب ومنظم

## الهيكل التقني

### 🗃️ قاعدة البيانات
```sql
CREATE TABLE expenses (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    company_id UUID REFERENCES companies(id),
    amount DECIMAL(10, 2) NOT NULL,
    reason VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

### 🔗 API Endpoints

#### GET /api/finance/expenses
جلب قائمة المصاريف مع التصفية

**المعاملات:**
- `companyId` (اختياري): معرف الشركة
- `startDate` (اختياري): تاريخ البداية (YYYY-MM-DD)
- `endDate` (اختياري): تاريخ النهاية (YYYY-MM-DD)
- `page` (اختياري): رقم الصفحة (افتراضي: 1)
- `limit` (اختياري): عدد العناصر في الصفحة (افتراضي: 10)

**مثال على الاستعلام:**
```bash
GET /api/finance/expenses?companyId=123&startDate=2024-01-01&endDate=2024-12-31&page=1&limit=20
```

**الاستجابة:**
```json
{
  "success": true,
  "data": {
    "expenses": [
      {
        "id": "expense-123",
        "companyId": "company-456",
        "companyName": "شركة المثال",
        "amount": 1500.50,
        "reason": "إيجار المكتب",
        "description": "دفع إيجار شهر يناير",
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalCount": 45,
      "totalPages": 3
    },
    "summary": [
      {
        "companyId": "company-456",
        "companyName": "شركة المثال",
        "totalAmount": 15000.75,
        "expenseCount": 12
      }
    ],
    "companies": [
      {
        "id": "company-456",
        "name": "شركة المثال"
      }
    ]
  }
}
```

#### POST /api/finance/expenses
إضافة مصروف جديد

**البيانات المطلوبة:**
```json
{
  "companyId": "company-456",
  "amount": 1500.50,
  "reason": "إيجار المكتب",
  "description": "دفع إيجار شهر يناير (اختياري)"
}
```

**الاستجابة:**
```json
{
  "success": true,
  "data": {
    "id": "expense-123",
    "companyId": "company-456",
    "amount": 1500.50,
    "reason": "إيجار المكتب",
    "description": "دفع إيجار شهر يناير",
    "createdAt": "2024-01-15T10:30:00Z"
  },
  "message": "تم إضافة المصروف بنجاح"
}
```

### 🎨 مكونات الواجهة

#### صفحة المصاريف الرئيسية
`src/app/dashboard/finance/expenses/page.tsx`

**المميزات:**
- عرض إحصائيات سريعة للمصاريف
- جدول مفصل لجميع المصاريف
- نموذج إضافة مصروف جديد
- أدوات التصفية والبحث
- تصدير التقارير

#### أقسام الصفحة:

1. **بطاقات الإحصائيات:**
   - إجمالي المصاريف
   - عدد المصاريف الكلي
   - عدد الشركات المشاركة
   - متوسط المصروف

2. **أدوات التصفية:**
   - اختيار الشركة
   - تحديد نطاق التواريخ
   - مسح التصفية

3. **تبويبات العرض:**
   - **قائمة المصاريف**: عرض تفصيلي لجميع المصاريف
   - **ملخص حسب الشركة**: تجميع المصاريف حسب كل شركة

4. **نموذج إضافة مصروف:**
   - اختيار الشركة (مطلوب)
   - مبلغ المصروف (مطلوب)
   - سبب المصروف (مطلوب)
   - تفاصيل إضافية (اختياري)

## التكامل مع النظام

### 🔗 ربط مع صندوق الشركات
- عند إضافة مصروف جديد، يتم خصم المبلغ من رصيد الشركة تلقائياً
- يتم تسجيل حركة محاسبية في جدول `account_movements`
- نوع الحركة: `expense` و `movementType`: `debit`

### 🔐 الصلاحيات
- يتطلب صلاحية `manage_finances` للوصول إلى صفحة المصاريف
- يتم التحقق من هوية المستخدم قبل إضافة أي مصروف

### 📱 التجاوب والتصميم
- تصميم متجاوب يعمل على جميع الأجهزة
- استخدام مكونات UI موحدة مع باقي النظام
- دعم اللغة العربية بالكامل

## ملفات النظام

### الملفات الأساسية:
```
src/
├── app/
│   ├── api/finance/expenses/route.ts     # API للمصاريف
│   └── dashboard/finance/expenses/page.tsx # صفحة المصاريف
├── types/index.ts                        # تعريف الأنواع (أضيف Expense)
├── components/sidebar.tsx                # إضافة رابط المصاريف
└── lib/db/schema.ts                      # إضافة جدول expenses

migrations/
└── 005_add_expenses_table.sql            # إنشاء جدول المصاريف

test_expenses_system.sh                   # اختبار النظام
```

### التحديثات على الملفات الموجودة:

#### `src/types/index.ts`
```typescript
// تم إضافة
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

export const expenseSchema = z.object({
  companyId: z.string().min(1, 'يجب اختيار الشركة'),
  amount: z.number().min(0.01, 'مبلغ المصروف يجب أن يكون أكبر من صفر'),
  reason: z.string().min(1, 'سبب المصروف مطلوب'),
  description: z.string().optional(),
});

export type ExpenseFormData = z.infer<typeof expenseSchema>;
```

#### `src/components/sidebar.tsx`
```typescript
// تم إضافة رابط المصاريف
{
  id: 'expenses',
  label: 'المصاريف',
  icon: DollarSign,
  href: '/dashboard/finance/expenses',
  permissions: ['manage_finances'],
}
```

#### `src/lib/db/schema.ts`
```typescript
// تم إضافة جدول expenses مع العلاقات
export const expenses = pgTable('expenses', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id),
  companyId: uuid('company_id').notNull().references(() => companies.id),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  reason: varchar('reason', { length: 255 }).notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
```

## 🧪 الاختبار

لاختبار النظام، قم بتشغيل:

```bash
chmod +x test_expenses_system.sh
./test_expenses_system.sh
```

يتضمن الاختبار:
- جلب قائمة المصاريف
- إضافة مصروف جديد
- التصفية حسب الشركة
- التصفية حسب التاريخ
- اختبار التحقق من صحة البيانات

## 🚀 التشغيل

1. **تطبيق Migration:**
   ```bash
   # تطبيق migration لإنشاء جدول expenses
   psql -d your_database -f migrations/005_add_expenses_table.sql
   ```

2. **الوصول إلى الصفحة:**
   ```
   http://localhost:3000/dashboard/finance/expenses
   ```

3. **استخدام API:**
   ```bash
   # جلب المصاريف
   curl http://localhost:3000/api/finance/expenses
   
   # إضافة مصروف
   curl -X POST http://localhost:3000/api/finance/expenses \
     -H "Content-Type: application/json" \
     -d '{"companyId":"123","amount":1500,"reason":"إيجار المكتب"}'
   ```

## 📈 إمكانيات التطوير المستقبلي

- **تصنيف المصاريف**: إضافة فئات للمصاريف (تشغيلية، إدارية، إلخ)
- **موافقات المصاريف**: نظام موافقة للمصاريف الكبيرة
- **ميزانيات الشركات**: تحديد ميزانيات شهرية لكل شركة
- **تقارير متقدمة**: رسوم بيانية ومقارنات شهرية
- **تنبيهات**: إشعارات عند تجاوز حدود معينة
- **ربط مع المحاسبة**: تكامل مع أنظمة محاسبية خارجية

---

تم إنشاء نظام المصاريف بنجاح ✅