import { NextResponse } from 'next/server';

// مخزن مؤقت لإعدادات الإيميل (في الواقع، هذا سيتم حفظه في قاعدة البيانات)
let emailTemplates = [
  {
    id: 'invoice_email',
    name: 'إيميل إرسال الفاتورة',
    subject: 'فاتورة جديدة من {company_name} - رقم {invoice_number}',
    body: `عزيزي/عزيزتي {client_name}،

نأمل أن تكون بخير. نرسل لك فاتورة جديدة من {company_name}.

تفاصيل الفاتورة:
- رقم الفاتورة: {invoice_number}
- التاريخ: {invoice_date}
- المبلغ الإجمالي: {total_amount}

يرجى مراجعة الفاتورة المرفقة والتواصل معنا في حال وجود أي استفسارات.

مع أطيب التحيات،
فريق {company_name}

---
{company_address}
الهاتف: {company_phone}
البريد الإلكتروني: {company_email}`,
    variables: [
      'client_name', 'company_name', 'invoice_number', 
      'invoice_date', 'total_amount', 'company_address', 
      'company_phone', 'company_email'
    ],
    updated_at: new Date().toISOString()
  }
];

// GET - جلب قوالب الإيميل
export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      templates: emailTemplates
    });
  } catch (error) {
    console.error('Error fetching email templates:', error);
    return NextResponse.json(
      { success: false, error: 'خطأ في جلب قوالب الإيميل' },
      { status: 500 }
    );
  }
}

// PUT - تحديث قالب إيميل
export async function PUT(request: Request) {
  try {
    const { templateId, subject, body } = await request.json();

    if (!templateId || !subject || !body) {
      return NextResponse.json(
        { success: false, error: 'جميع الحقول مطلوبة' },
        { status: 400 }
      );
    }

    // البحث عن القالب وتحديثه
    const templateIndex = emailTemplates.findIndex(t => t.id === templateId);
    
    if (templateIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'القالب غير موجود' },
        { status: 404 }
      );
    }

    emailTemplates[templateIndex] = {
      ...emailTemplates[templateIndex],
      subject,
      body,
      updated_at: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      message: 'تم تحديث قالب الإيميل بنجاح',
      template: emailTemplates[templateIndex]
    });

  } catch (error) {
    console.error('Error updating email template:', error);
    return NextResponse.json(
      { success: false, error: 'خطأ في تحديث قالب الإيميل' },
      { status: 500 }
    );
  }
}

// POST - إنشاء قالب إيميل جديد
export async function POST(request: Request) {
  try {
    const { name, subject, body, variables } = await request.json();

    if (!name || !subject || !body) {
      return NextResponse.json(
        { success: false, error: 'جميع الحقول مطلوبة' },
        { status: 400 }
      );
    }

    const newTemplate = {
      id: `template_${Date.now()}`,
      name,
      subject,
      body,
      variables: variables || [],
      updated_at: new Date().toISOString()
    };

    emailTemplates.push(newTemplate);

    return NextResponse.json({
      success: true,
      message: 'تم إنشاء قالب الإيميل بنجاح',
      template: newTemplate
    });

  } catch (error) {
    console.error('Error creating email template:', error);
    return NextResponse.json(
      { success: false, error: 'خطأ في إنشاء قالب الإيميل' },
      { status: 500 }
    );
  }
}