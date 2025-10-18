import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-middleware';

// بيانات وهمية للعملاء - في التطبيق الحقيقي ستأتي من قاعدة البيانات
const mockClients = [
  {
    id: 'c1',
    name: 'شركة النجاح للتجارة',
    email: 'info@success-trade.com',
    phone: '+966501111111',
    address: 'الرياض، المملكة العربية السعودية',
    taxNumber: '300123456789103',
    contactPerson: 'أحمد محمد',
    status: 'active',
    createdAt: '2024-01-10T08:00:00Z',
  },
  {
    id: 'c2',
    name: 'مؤسسة التقدم للمقاولات',
    email: 'contracts@progress.com',
    phone: '+966502222222',
    address: 'جدة، المملكة العربية السعودية',
    taxNumber: '300987654321103',
    contactPerson: 'فاطمة أحمد',
    status: 'active',
    createdAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'c3',
    name: 'شركة الابتكار التقني',
    email: 'tech@innovation.com',
    phone: '+966503333333',
    address: 'الدمام، المملكة العربية السعودية',
    taxNumber: '300555666777103',
    contactPerson: 'محمد علي',
    status: 'active',
    createdAt: '2024-01-20T14:15:00Z',
  },
  {
    id: 'c4',
    name: 'مجموعة الأعمال المتطورة',
    email: 'business@advanced.com',
    phone: '+966504444444',
    address: 'مكة المكرمة، المملكة العربية السعودية',
    taxNumber: '300111222333103',
    contactPerson: 'سارة خالد',
    status: 'active',
    createdAt: '2024-02-01T09:45:00Z',
  },
  {
    id: 'c5',
    name: 'شركة الحلول الذكية',
    email: 'smart@solutions.com',
    phone: '+966505555555',
    address: 'المدينة المنورة، المملكة العربية السعودية',
    taxNumber: '300444555666103',
    contactPerson: 'عبدالله حسن',
    status: 'inactive',
    createdAt: '2024-02-05T11:20:00Z',
  },
];

export const GET = requireAuth(async (request, user) => {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status'); // 'active', 'inactive', أو undefined للجميع
  const search = searchParams.get('search'); // البحث في الاسم أو البريد الإلكتروني

  let filteredClients = mockClients;

  // فلترة حسب الحالة
  if (status) {
    filteredClients = filteredClients.filter(client => client.status === status);
  }

  // البحث في الاسم أو البريد الإلكتروني
  if (search) {
    const searchLower = search.toLowerCase();
    filteredClients = filteredClients.filter(client =>
      client.name.toLowerCase().includes(searchLower) ||
      client.email.toLowerCase().includes(searchLower) ||
      client.contactPerson.toLowerCase().includes(searchLower)
    );
  }

  return NextResponse.json({
    success: true,
    data: filteredClients,
    message: 'تم جلب قائمة العملاء بنجاح',
  });
});

export const POST = requireAuth(async (request, user) => {
  const data = await request.json();
  
  // تحقق من البيانات المطلوبة
  if (!data.name || !data.email || !data.phone) {
    return NextResponse.json(
      { success: false, message: 'البيانات المطلوبة غير مكتملة' },
      { status: 400 }
    );
  }

  // في التطبيق الحقيقي، هنا ستقوم بحفظ البيانات في قاعدة البيانات
  const newClient = {
    id: 'c' + Date.now(),
    ...data,
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  return NextResponse.json({
    success: true,
    data: newClient,
    message: 'تم إضافة العميل بنجاح',
  });
});