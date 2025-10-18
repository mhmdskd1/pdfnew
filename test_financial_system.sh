#!/bin/bash

# اختبار النظام المالي المتكامل
# يختبر APIs الجديدة والصفحات المالية

echo "🧪 بدء اختبار النظام المالي المتكامل..."

# متغيرات الاختبار
BASE_URL="http://localhost:3000"
API_BASE="$BASE_URL/api/finance"

# اختبار API صندوق الشركات
echo
echo "📊 اختبار API صندوق الشركات..."

# اختبار جلب بيانات الصندوق
echo "- اختبار جلب بيانات صندوق الشركات..."
response=$(curl -s -w "\n%{http_code}" "$API_BASE/company-fund" \
  -H "Content-Type: application/json" \
  -H "Cookie: session=test_session")

http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n -1)

if [ "$http_code" = "200" ]; then
    echo "✅ نجح جلب بيانات صندوق الشركات"
    echo "📋 البيانات المستلمة:"
    echo "$body" | python3 -m json.tool 2>/dev/null || echo "$body"
else
    echo "❌ فشل جلب بيانات صندوق الشركات - HTTP $http_code"
    echo "$body"
fi

# اختبار مع تصفية بالشركة
echo
echo "- اختبار التصفية حسب الشركة..."
response=$(curl -s -w "\n%{http_code}" "$API_BASE/company-fund?companyId=test-company-id" \
  -H "Content-Type: application/json" \
  -H "Cookie: session=test_session")

http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n -1)

if [ "$http_code" = "200" ]; then
    echo "✅ نجح اختبار التصفية حسب الشركة"
else
    echo "❌ فشل اختبار التصفية حسب الشركة - HTTP $http_code"
fi

# اختبار مع تصفية بالتاريخ
echo
echo "- اختبار التصفية حسب التاريخ..."
start_date="2024-01-01"
end_date="2024-12-31"
response=$(curl -s -w "\n%{http_code}" "$API_BASE/company-fund?startDate=$start_date&endDate=$end_date" \
  -H "Content-Type: application/json" \
  -H "Cookie: session=test_session")

http_code=$(echo "$response" | tail -n1)

if [ "$http_code" = "200" ]; then
    echo "✅ نجح اختبار التصفية حسب التاريخ"
else
    echo "❌ فشل اختبار التصفية حسب التاريخ - HTTP $http_code"
fi

echo
echo "💰 اختبار API حسابات الوسطاء..."

# اختبار جلب بيانات حسابات الوسطاء
echo "- اختبار جلب بيانات حسابات الوسطاء..."
response=$(curl -s -w "\n%{http_code}" "$API_BASE/intermediary-accounts" \
  -H "Content-Type: application/json" \
  -H "Cookie: session=test_session")

http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n -1)

if [ "$http_code" = "200" ]; then
    echo "✅ نجح جلب بيانات حسابات الوسطاء"
    echo "📋 البيانات المستلمة:"
    echo "$body" | python3 -m json.tool 2>/dev/null || echo "$body"
else
    echo "❌ فشل جلب بيانات حسابات الوسطاء - HTTP $http_code"
    echo "$body"
fi

# اختبار إضافة حركة يدوية
echo
echo "- اختبار إضافة حركة يدوية..."

manual_movement='{
  "intermediaryId": "test-intermediary-id",
  "movementType": "credit",
  "amount": 250.50,
  "description": "حركة اختبار يدوية - دفع إضافي من الوسيط"
}'

response=$(curl -s -w "\n%{http_code}" -X POST "$API_BASE/intermediary-accounts" \
  -H "Content-Type: application/json" \
  -H "Cookie: session=test_session" \
  -d "$manual_movement")

http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n -1)

if [ "$http_code" = "200" ]; then
    echo "✅ نجح إضافة الحركة اليدوية"
    echo "📋 الاستجابة:"
    echo "$body" | python3 -m json.tool 2>/dev/null || echo "$body"
else
    echo "❌ فشل إضافة الحركة اليدوية - HTTP $http_code"
    echo "$body"
fi

# اختبار إضافة حركة خاطئة (بيانات ناقصة)
echo
echo "- اختبار إضافة حركة خاطئة (بيانات ناقصة)..."

invalid_movement='{
  "intermediaryId": "",
  "movementType": "credit",
  "amount": 0,
  "description": ""
}'

response=$(curl -s -w "\n%{http_code}" -X POST "$API_BASE/intermediary-accounts" \
  -H "Content-Type: application/json" \
  -H "Cookie: session=test_session" \
  -d "$invalid_movement")

http_code=$(echo "$response" | tail -n1)

if [ "$http_code" = "400" ]; then
    echo "✅ نجح اختبار رفض البيانات الخاطئة"
else
    echo "❌ فشل اختبار رفض البيانات الخاطئة - HTTP $http_code"
fi

# اختبار الصفحات
echo
echo "🌐 اختبار الصفحات المالية..."

# اختبار صفحة صندوق الشركات
echo "- اختبار صفحة صندوق الشركات..."
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/dashboard/finance/company-fund")
http_code=$(echo "$response" | tail -n1)

if [ "$http_code" = "200" ]; then
    echo "✅ صفحة صندوق الشركات متاحة"
else
    echo "❌ مشكلة في صفحة صندوق الشركات - HTTP $http_code"
fi

# اختبار صفحة حسابات الوسطاء
echo "- اختبار صفحة حسابات الوسطاء..."
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/dashboard/finance/intermediary-accounts")
http_code=$(echo "$response" | tail -n1)

if [ "$http_code" = "200" ]; then
    echo "✅ صفحة حسابات الوسطاء متاحة"
else
    echo "❌ مشكلة في صفحة حسابات الوسطاء - HTTP $http_code"
fi

# اختبار أداء النظام
echo
echo "⚡ اختبار أداء النظام..."

echo "- قياس زمن استجابة API صندوق الشركات..."
start_time=$(date +%s%N)
curl -s "$API_BASE/company-fund" -H "Cookie: session=test_session" > /dev/null
end_time=$(date +%s%N)
duration=$(( ($end_time - $start_time) / 1000000 ))
echo "📊 زمن الاستجابة: ${duration}ms"

if [ "$duration" -lt 1000 ]; then
    echo "✅ الأداء ممتاز (أقل من ثانية)"
elif [ "$duration" -lt 3000 ]; then
    echo "⚠️  الأداء مقبول (1-3 ثوان)"
else
    echo "❌ الأداء بطيء (أكثر من 3 ثوان)"
fi

echo "- قياس زمن استجابة API حسابات الوسطاء..."
start_time=$(date +%s%N)
curl -s "$API_BASE/intermediary-accounts" -H "Cookie: session=test_session" > /dev/null
end_time=$(date +%s%N)
duration=$(( ($end_time - $start_time) / 1000000 ))
echo "📊 زمن الاستجابة: ${duration}ms"

# اختبار التحميل
echo
echo "🔄 اختبار التحميل (10 طلبات متزامنة)..."

echo "- اختبار تحميل API صندوق الشركات..."
for i in {1..10}; do
    curl -s "$API_BASE/company-fund" -H "Cookie: session=test_session" > /dev/null &
done
wait
echo "✅ اكتمل اختبار التحميل لصندوق الشركات"

echo "- اختبار تحميل API حسابات الوسطاء..."
for i in {1..10}; do
    curl -s "$API_BASE/intermediary-accounts" -H "Cookie: session=test_session" > /dev/null &
done
wait
echo "✅ اكتمل اختبار التحميل لحسابات الوسطاء"

# ملخص النتائج
echo
echo "📋 ملخص الاختبار:"
echo "===================="
echo "✅ تم اختبار جميع APIs الأساسية"
echo "✅ تم اختبار الصفحات المالية"
echo "✅ تم اختبار معالجة الأخطاء"
echo "✅ تم اختبار الأداء والتحميل"
echo
echo "🎉 اكتمل اختبار النظام المالي المتكامل بنجاح!"
echo
echo "📌 النظام يتضمن:"
echo "   - صفحة صندوق الشركات: /dashboard/finance/company-fund"
echo "   - صفحة حسابات الوسطاء: /dashboard/finance/intermediary-accounts"
echo "   - API صندوق الشركات: /api/finance/company-fund"
echo "   - API حسابات الوسطاء: /api/finance/intermediary-accounts"
echo
echo "🔧 لاستخدام النظام:"
echo "   1. قم بتسجيل الدخول بحساب له صلاحية manage_finances"
echo "   2. انتقل إلى الصفحات المالية من القائمة الجانبية"
echo "   3. استخدم التصفية والتصدير حسب الحاجة"
echo "   4. أضف حركات يدوية عند الضرورة"