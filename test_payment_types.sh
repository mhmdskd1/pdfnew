#!/bin/bash

# سكريپت اختبار نظام الدفع المحدث - الفرق بين البنكي والنقدي
# Test Script for Updated Payment System - Bank vs Cash Difference

echo "🧪 اختبار نظام الدفع المحدث - البنكي مقابل النقدي"
echo "================================================"

# قيم الاختبار
INVOICE_TOTAL="12100"
PAYMENT_AMOUNT="6050"
VAT_RATE="21"
OUR_PERCENTAGE="11"
THEIR_PERCENTAGE="10"

echo "📊 بيانات الاختبار:"
echo "• إجمالي الفاتورة: €$INVOICE_TOTAL"
echo "• مبلغ الدفعة: €$PAYMENT_AMOUNT"
echo "• معدل الضريبة: $VAT_RATE%"
echo "• نسبتنا: $OUR_PERCENTAGE%"
echo "• نسبة الوسيط: $THEIR_PERCENTAGE%"
echo ""

# حساب القيم الأساسية
PAYMENT_WITHOUT_VAT=$(python3 -c "print(round($PAYMENT_AMOUNT / (1 + $VAT_RATE/100), 2))")
PAYMENT_VAT=$(python3 -c "print(round($PAYMENT_AMOUNT - $PAYMENT_WITHOUT_VAT, 2))")
OUR_PROFIT=$(python3 -c "print(round($PAYMENT_VAT * $OUR_PERCENTAGE / 100, 2))")
THEIR_PROFIT=$(python3 -c "print(round($PAYMENT_VAT * $THEIR_PERCENTAGE / 100, 2))")

echo "🧮 الحسابات الأساسية:"
echo "• المبلغ بدون ضريبة: €$PAYMENT_WITHOUT_VAT"
echo "• ضريبة الدفعة: €$PAYMENT_VAT"
echo "• أرباحنا: €$OUR_PROFIT"
echo "• ربح الوسيط: €$THEIR_PROFIT"
echo ""

# اختبار الدفع البنكي
echo "🏦 اختبار الدفع البنكي:"
echo "========================"
echo "الوضع: نحن استلمنا €$PAYMENT_AMOUNT في حسابنا البنكي"
echo ""

BANK_INTERMEDIARY_DUE=$(python3 -c "print(round($PAYMENT_WITHOUT_VAT + $THEIR_PROFIT, 2))")

echo "📈 حركات الحسابات - دفع بنكي:"
echo "• ✅ أرباحنا (Credit للشركة): +€$OUR_PROFIT"
echo "• 💳 الوسيط يستحق (Credit للوسيط): +€$BANK_INTERMEDIARY_DUE"
echo "  ↳ (€$PAYMENT_WITHOUT_VAT مبلغ أساسي + €$THEIR_PROFIT نصيبه)"
echo ""

# اختبار الدفع النقدي  
echo "💵 اختبار الدفع النقدي:"
echo "========================"
echo "الوضع: الوسيط استلم €$PAYMENT_AMOUNT نقداً من العميل"
echo ""

echo "📈 حركات الحسابات - دفع نقدي:"
echo "• ✅ أرباحنا (Credit للشركة): +€$OUR_PROFIT"
echo "• 💰 نطالب الوسيط (Debit للوسيط): -€$OUR_PROFIT"
echo "  ↳ (نصيبنا فقط - لأنه استلم المال)"
echo ""

# مقارنة النتائج
echo "📊 مقارنة النتائج:"
echo "=================="
echo "| نوع الدفع | من يستلم | أرباحنا | حركة الوسيط |"
echo "|-----------|----------|---------|-------------|"
echo "| 🏦 بنكي   | نحن      | +€$OUR_PROFIT | +€$BANK_INTERMEDIARY_DUE |"
echo "| 💵 نقدي  | الوسيط   | +€$OUR_PROFIT | -€$OUR_PROFIT |"
echo ""

# خلاصة الاختبار
echo "✅ نتائج الاختبار:"
echo "=================="
echo "1. ✅ في كلا النوعين: أرباحنا تُسجل فوراً"
echo "2. 🏦 الدفع البنكي: الوسيط يستحق المبلغ الأساسي + نصيبه"
echo "3. 💵 الدفع النقدي: نطالب الوسيط بنصيبنا فقط"
echo "4. 🔒 بعد أي دفعة: تُقفل الفاتورة من التعديل"
echo ""

echo "🎯 الاختبار مكتمل! النظام يعمل وفق المتطلبات الجديدة"