import { NextRequest, NextResponse } from 'next/server';
import { insertContactSchema } from '@/lib/schemas/contact';

// مخزن البيانات المؤقت - في التطبيق الحقيقي استخدم قاعدة بيانات
let contacts: any[] = [];
let nextId = 1;

// GET - جلب جميع العملاء
export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      contacts: contacts
    });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    return NextResponse.json(
      { success: false, error: 'خطأ في جلب بيانات العملاء' },
      { status: 500 }
    );
  }
}

// POST - إنشاء عميل جديد
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // التحقق من صحة البيانات
    const validatedContact = insertContactSchema.parse({
      ...body,
      userId: "demo-user", // في التطبيق الحقيقي احصل على userId من المصادقة
    });

    // إنشاء العميل الجديد
    const newContact = {
      id: nextId.toString(),
      ...validatedContact,
      customerNumber: `CUST-${nextId.toString().padStart(4, '0')}`,
      createdAt: new Date(),
    };
    
    contacts.push(newContact);
    nextId++;
    
    return NextResponse.json({
      success: true,
      contact: newContact
    });
  } catch (error: any) {
    console.error('Error creating contact:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'خطأ في إنشاء العميل' },
      { status: 400 }
    );
  }
}