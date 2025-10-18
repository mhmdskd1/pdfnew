-- إضافة جدول المصاريف
CREATE TABLE IF NOT EXISTS expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    reason VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- إضافة فهرس للبحث السريع
CREATE INDEX IF NOT EXISTS idx_expenses_company_id ON expenses(company_id);
CREATE INDEX IF NOT EXISTS idx_expenses_user_id ON expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_expenses_created_at ON expenses(created_at);

-- تحديث جدول account_movements لدعم expense
UPDATE account_movements 
SET related_type = 'expense' 
WHERE related_type = 'expense' AND id IS NOT NULL;

-- إضافة تعليق على الجدول
COMMENT ON TABLE expenses IS 'جدول المصاريف - يحفظ مصاريف كل شركة';
COMMENT ON COLUMN expenses.reason IS 'سبب المصروف';
COMMENT ON COLUMN expenses.description IS 'تفاصيل إضافية عن المصروف';