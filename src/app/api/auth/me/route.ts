import { NextRequest, NextResponse } from 'next/server';

interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: 'admin' | 'employee';
  permissions: string[];
  isActive: boolean;
}

export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json(
        { error: 'Token مطلوب' },
        { status: 401 }
      );
    }

    // في التطبيق الحقيقي، هنا سيتم التحقق من صحة الـ token
    // واستخراج معلومات المستخدم من قاعدة البيانات

    // محاكاة مستخدم مدير النظام
    const user: User = {
      id: '1',
      username: 'admin',
      email: 'admin@company.nl',
      fullName: 'محمد أحمد الإداري',
      role: 'admin',
      permissions: [
        'create_invoices',
        'view_invoices',
        'manage_clients',
        'manage_companies',
        'manage_intermediaries',
        'view_reports',
        'manage_finances',
        'system_settings'
      ],
      isActive: true
    };

    return NextResponse.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Auth verification error:', error);
    return NextResponse.json(
      { error: 'خطأ في التحقق من المصادقة' },
      { status: 500 }
    );
  }
}