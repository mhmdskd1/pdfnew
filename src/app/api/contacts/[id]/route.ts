import { NextRequest, NextResponse } from 'next/server';

// مخزن البيانات المؤقت
let contacts: any[] = [];

// GET - جلب عميل محدد
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const contact = contacts.find(c => c.id === params.id);
    
    if (!contact) {
      return NextResponse.json(
        { success: false, error: 'العميل غير موجود' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      contact: contact
    });
  } catch (error) {
    console.error('Error fetching contact:', error);
    return NextResponse.json(
      { success: false, error: 'خطأ في جلب بيانات العميل' },
      { status: 500 }
    );
  }
}

// PATCH - تحديث بيانات عميل
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const updates = await request.json();
    const contactIndex = contacts.findIndex(c => c.id === params.id);
    
    if (contactIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'العميل غير موجود' },
        { status: 404 }
      );
    }
    
    // تحديث البيانات
    contacts[contactIndex] = {
      ...contacts[contactIndex],
      ...updates,
      updatedAt: new Date(),
    };
    
    return NextResponse.json({
      success: true,
      contact: contacts[contactIndex]
    });
  } catch (error) {
    console.error('Error updating contact:', error);
    return NextResponse.json(
      { success: false, error: 'خطأ في تحديث العميل' },
      { status: 400 }
    );
  }
}

// DELETE - حذف عميل
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const contactIndex = contacts.findIndex(c => c.id === params.id);
    
    if (contactIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'العميل غير موجود' },
        { status: 404 }
      );
    }
    
    // حذف العميل
    contacts.splice(contactIndex, 1);
    
    return NextResponse.json({
      success: true,
      message: 'تم حذف العميل بنجاح'
    });
  } catch (error) {
    console.error('Error deleting contact:', error);
    return NextResponse.json(
      { success: false, error: 'خطأ في حذف العميل' },
      { status: 500 }
    );
  }
}