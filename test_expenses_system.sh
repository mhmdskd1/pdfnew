#!/bin/bash

# اختبار نظام المصاريف
echo "🧪 اختبار نظام المصاريف..."

API_BASE="http://localhost:3000/api/finance/expenses"

echo ""
echo "1️⃣ اختبار جلب المصاريف (GET)"
echo "GET $API_BASE"
curl -X GET "$API_BASE" \
  -H "Content-Type: application/json" \
  | jq '.'

echo ""
echo "2️⃣ اختبار إضافة مصروف جديد (POST)"
EXPENSE_DATA='{
  "companyId": "test-company-id",
  "amount": 1500.50,
  "reason": "إيجار المكتب - شهر يناير",
  "description": "دفع إيجار مكتب الشركة للشهر الحالي"
}'

echo "POST $API_BASE"
echo "البيانات: $EXPENSE_DATA"
curl -X POST "$API_BASE" \
  -H "Content-Type: application/json" \
  -d "$EXPENSE_DATA" \
  | jq '.'

echo ""
echo "3️⃣ اختبار التصفية حسب الشركة"
echo "GET $API_BASE?companyId=test-company-id"
curl -X GET "$API_BASE?companyId=test-company-id" \
  -H "Content-Type: application/json" \
  | jq '.'

echo ""
echo "4️⃣ اختبار التصفية حسب التاريخ"
START_DATE="2024-01-01"
END_DATE="2024-12-31"
echo "GET $API_BASE?startDate=$START_DATE&endDate=$END_DATE"
curl -X GET "$API_BASE?startDate=$START_DATE&endDate=$END_DATE" \
  -H "Content-Type: application/json" \
  | jq '.'

echo ""
echo "5️⃣ اختبار التصفية المتقدمة مع الصفحات"
echo "GET $API_BASE?page=1&limit=5"
curl -X GET "$API_BASE?page=1&limit=5" \
  -H "Content-Type: application/json" \
  | jq '.'

echo ""
echo "6️⃣ اختبار بيانات غير صحيحة"
INVALID_DATA='{
  "companyId": "",
  "amount": -100,
  "reason": ""
}'

echo "POST $API_BASE"
echo "البيانات غير الصحيحة: $INVALID_DATA"
curl -X POST "$API_BASE" \
  -H "Content-Type: application/json" \
  -d "$INVALID_DATA" \
  | jq '.'

echo ""
echo "✅ انتهاء اختبار نظام المصاريف"
echo ""
echo "📋 ملخص الاختبارات:"
echo "   - GET /api/finance/expenses (جلب جميع المصاريف)"
echo "   - POST /api/finance/expenses (إضافة مصروف جديد)"
echo "   - GET /api/finance/expenses?companyId=... (التصفية حسب الشركة)"
echo "   - GET /api/finance/expenses?startDate=...&endDate=... (التصفية حسب التاريخ)"
echo "   - GET /api/finance/expenses?page=...&limit=... (التصفية مع الصفحات)"
echo "   - POST /api/finance/expenses (اختبار البيانات غير الصحيحة)"
echo ""
echo "🔗 روابط الصفحات:"
echo "   - صفحة المصاريف: http://localhost:3000/dashboard/finance/expenses"
echo "   - API المصاريف: http://localhost:3000/api/finance/expenses"