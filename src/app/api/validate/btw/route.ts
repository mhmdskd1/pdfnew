import { NextRequest, NextResponse } from 'next/server';

// التحقق من رقم BTW (VIES API)
export async function POST(request: NextRequest) {
  try {
    const { btwNumber } = await request.json();
    
    if (!btwNumber) {
      return NextResponse.json({ 
        valid: false,
        error: "رقم BTW مطلوب" 
      }, { status: 400 });
    }

    const cleanNumber = btwNumber.replace(/\s/g, '').toUpperCase();
    
    // التحقق من الصيغة
    if (!cleanNumber.startsWith('NL') || cleanNumber.length < 12) {
      return NextResponse.json({ 
        valid: false, 
        error: "صيغة رقم BTW غير صحيحة. يجب أن يبدأ بـ NL ويتبعه 9 أرقام و B و رقمين" 
      });
    }

    // استخراج رقم VAT
    const vatNumber = cleanNumber.substring(2);
    const viesUrl = `https://ec.europa.eu/taxation_customs/vies/rest-api/ms/NL/vat/${vatNumber}`;

    try {
      const response = await fetch(viesUrl);
      const data = await response.json();

      if (data.isValid) {
        return NextResponse.json({
          valid: true,
          companyName: data.name || '',
          companyAddress: data.address || '',
          countryCode: data.countryCode,
          vatNumber: cleanNumber
        });
      } else {
        return NextResponse.json({
          valid: false,
          error: "رقم BTW غير صحيح أو غير موجود في السجل الأوروبي"
        });
      }
    } catch (apiError) {
      console.error('VIES API Error:', apiError);
      return NextResponse.json({
        valid: false,
        error: "فشل التحقق من رقم BTW. يرجى المحاولة لاحقاً"
      });
    }
  } catch (error) {
    console.error('BTW validation error:', error);
    return NextResponse.json({ 
      valid: false, 
      error: "حدث خطأ أثناء التحقق من رقم BTW" 
    }, { status: 500 });
  }
}