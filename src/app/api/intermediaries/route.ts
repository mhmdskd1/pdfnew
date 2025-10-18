import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-middleware';

// بيانات وهمية للوسطاء - في التطبيق الحقيقي ستأتي من قاعدة البيانات
const mockIntermediaries = [
  {
    id: 'int1',
    name: 'وسيط التجارة المحدودة',
    email: 'trade@intermediary.com',
    phone: '+966501234567',
    type: 'intermediary',
    status: 'active',
    createdAt: '2024-01-15T08:00:00Z',
  },
  {
    id: 'int2',
    name: 'شركة الوساطة المالية',
    email: 'finance@broker.com',
    phone: '+966507654321',
    type: 'intermediary',
    status: 'active',
    createdAt: '2024-01-20T10:30:00Z',
  },
  {
    id: 'int3',
    name: 'مؤسسة الاستثمار الأولى',
    email: 'invest@company.com',
    phone: '+966512345678',
    type: 'funder',
    status: 'active',
    createdAt: '2024-02-01T14:15:00Z',
  },
  {
    id: 'int4',
    name: 'صندوق التطوير التجاري',
    email: 'development@fund.com',
    phone: '+966598765432',
    type: 'funder',
    status: 'active',
    createdAt: '2024-02-10T09:45:00Z',
  },
];

export const GET = requireAuth(async (request, user) => {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type'); // 'intermediary', 'funder', أو undefined للجميع

  let filteredIntermediaries = mockIntermediaries;

  // فلترة حسب النوع إذا تم تحديده
  if (type) {
    filteredIntermediaries = mockIntermediaries.filter(item => item.type === type);
  }

  return NextResponse.json({
    success: true,
    data: filteredIntermediaries,
    message: 'تم جلب قائمة الوسطاء بنجاح',
  });
});

export const POST = requireAuth(async (request, user) => {
  const data = await request.json();
  
  // تحقق من البيانات المطلوبة
  if (!data.name || !data.email || !data.type) {
    return NextResponse.json(
      { success: false, message: 'البيانات المطلوبة غير مكتملة' },
      { status: 400 }
    );
  }

  // في التطبيق الحقيقي، هنا ستقوم بحفظ البيانات في قاعدة البيانات
  const newIntermediary = {
    id: 'int' + Date.now(),
    ...data,
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  return NextResponse.json({
    success: true,
    data: newIntermediary,
    message: 'تم إضافة الوسيط بنجاح',
  });
});