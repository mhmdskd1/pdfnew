import { NextRequest, NextResponse } from 'next/server';

interface Employee {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'employee';
  status: 'active' | 'inactive';
  created_at: string;
  last_login?: string;
  permissions: string[];
}

interface CreateEmployeeRequest {
  full_name: string;
  email: string;
  phone?: string;
  password: string;
  role: 'admin' | 'employee';
  permissions: string[];
}

interface UpdateEmployeeRequest {
  full_name?: string;
  email?: string;
  phone?: string;
  role?: 'admin' | 'employee';
  status?: 'active' | 'inactive';
  permissions?: string[];
}

// GET - جلب قائمة الموظفين
export async function GET(req: NextRequest) {
  try {
    // في التطبيق الحقيقي، هنا سيتم جلب البيانات من قاعدة البيانات
    const mockEmployees: Employee[] = [
      {
        id: '1',
        full_name: 'محمد أحمد الإداري',
        email: 'admin@company.nl',
        phone: '+31-20-1234567',
        role: 'admin',
        status: 'active',
        created_at: '2024-01-01T00:00:00Z',
        last_login: '2024-01-20T14:30:00Z',
        permissions: ['create_invoices', 'view_invoices', 'manage_clients', 'manage_companies', 'manage_intermediaries', 'view_reports', 'manage_finances', 'system_settings']
      },
      {
        id: '2',
        full_name: 'فاطمة سالم المحاسبة',
        email: 'fatma@company.nl',
        phone: '+31-20-2345678',
        role: 'employee',
        status: 'active',
        created_at: '2024-01-05T00:00:00Z',
        last_login: '2024-01-19T16:45:00Z',
        permissions: ['create_invoices', 'view_invoices', 'view_reports', 'manage_finances']
      },
      {
        id: '3',
        full_name: 'سارة خالد المبيعات',
        email: 'sara@company.nl',
        phone: '+31-20-3456789',
        role: 'employee',
        status: 'active',
        created_at: '2024-01-10T00:00:00Z',
        last_login: '2024-01-18T10:20:00Z',
        permissions: ['create_invoices', 'view_invoices', 'manage_clients']
      }
    ];

    return NextResponse.json({
      success: true,
      employees: mockEmployees
    });

  } catch (error) {
    console.error('Get employees error:', error);
    return NextResponse.json(
      { error: 'خطأ في جلب بيانات الموظفين' },
      { status: 500 }
    );
  }
}

// POST - إنشاء موظف جديد
export async function POST(req: NextRequest) {
  try {
    const body: CreateEmployeeRequest = await req.json();
    const { full_name, email, phone, password, role, permissions } = body;

    // التحقق من البيانات المطلوبة
    if (!full_name || !email || !password) {
      return NextResponse.json(
        { error: 'الاسم والبريد الإلكتروني وكلمة المرور مطلوبة' },
        { status: 400 }
      );
    }

    // التحقق من صحة البريد الإلكتروني
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'البريد الإلكتروني غير صحيح' },
        { status: 400 }
      );
    }

    // التحقق من قوة كلمة المرور
    if (password.length < 8) {
      return NextResponse.json(
        { error: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل' },
        { status: 400 }
      );
    }

    // في التطبيق الحقيقي، هنا سيتم:
    // 1. التحقق من عدم وجود البريد الإلكتروني مسبقاً
    // 2. تشفير كلمة المرور
    // 3. حفظ الموظف في قاعدة البيانات
    // 4. إرسال بريد إلكتروني ترحيبي

    const newEmployee: Employee = {
      id: Date.now().toString(),
      full_name,
      email,
      phone,
      role,
      status: 'active',
      created_at: new Date().toISOString(),
      permissions
    };

    return NextResponse.json({
      success: true,
      message: 'تم إنشاء حساب الموظف بنجاح',
      employee: newEmployee
    });

  } catch (error) {
    console.error('Create employee error:', error);
    return NextResponse.json(
      { error: 'خطأ في إنشاء حساب الموظف' },
      { status: 500 }
    );
  }
}

// PUT - تحديث بيانات موظف
export async function PUT(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const employeeId = url.searchParams.get('id');

    if (!employeeId) {
      return NextResponse.json(
        { error: 'معرف الموظف مطلوب' },
        { status: 400 }
      );
    }

    const body: UpdateEmployeeRequest = await req.json();

    // في التطبيق الحقيقي، هنا سيتم:
    // 1. التحقق من وجود الموظف
    // 2. التحقق من الصلاحيات
    // 3. تحديث البيانات في قاعدة البيانات

    return NextResponse.json({
      success: true,
      message: 'تم تحديث بيانات الموظف بنجاح'
    });

  } catch (error) {
    console.error('Update employee error:', error);
    return NextResponse.json(
      { error: 'خطأ في تحديث بيانات الموظف' },
      { status: 500 }
    );
  }
}

// DELETE - حذف موظف
export async function DELETE(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const employeeId = url.searchParams.get('id');

    if (!employeeId) {
      return NextResponse.json(
        { error: 'معرف الموظف مطلوب' },
        { status: 400 }
      );
    }

    // في التطبيق الحقيقي، هنا سيتم:
    // 1. التحقق من وجود الموظف
    // 2. التأكد من أنه ليس مدير النظام الوحيد
    // 3. حذف الموظف من قاعدة البيانات

    return NextResponse.json({
      success: true,
      message: 'تم حذف الموظف بنجاح'
    });

  } catch (error) {
    console.error('Delete employee error:', error);
    return NextResponse.json(
      { error: 'خطأ في حذف الموظف' },
      { status: 500 }
    );
  }
}