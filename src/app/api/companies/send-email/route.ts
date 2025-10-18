import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

interface EmailConfig {
  smtp_host: string;
  smtp_port: number;
  smtp_username: string;
  smtp_password: string;
  from_name: string;
  from_email: string;
}

interface EmailRequest {
  companyId: string;
  recipientEmail: string;
  subject: string;
  htmlContent: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType: string;
  }>;
}

// Mock function to get company email config
const getCompanyEmailConfig = async (companyId: string): Promise<EmailConfig | null> => {
  // في التطبيق الحقيقي، هذا سيجلب البيانات من قاعدة البيانات
  const mockCompanies = [
    {
      id: '1',
      email_config: {
        smtp_host: 'smtp.gmail.com',
        smtp_port: 587,
        smtp_username: 'info@alnoor-trading.com',
        smtp_password: 'app-specific-password',
        from_name: 'شركة النور للتجارة',
        from_email: 'info@alnoor-trading.com',
      }
    }
  ];

  const company = mockCompanies.find(c => c.id === companyId);
  return company?.email_config || null;
};

export async function POST(request: NextRequest) {
  try {
    const { companyId, recipientEmail, subject, htmlContent, attachments }: EmailRequest = await request.json();

    // Get company email configuration
    const emailConfig = await getCompanyEmailConfig(companyId);
    if (!emailConfig) {
      return NextResponse.json(
        { success: false, error: 'لم يتم تكوين إعدادات الإيميل لهذه الشركة' },
        { status: 400 }
      );
    }

    // Create transporter using company's email settings
    const transporter = nodemailer.createTransport({
      host: emailConfig.smtp_host,
      port: emailConfig.smtp_port,
      secure: emailConfig.smtp_port === 465,
      auth: {
        user: emailConfig.smtp_username,
        pass: emailConfig.smtp_password,
      },
    });

    // Verify transporter configuration
    try {
      await transporter.verify();
    } catch (error) {
      console.error('SMTP configuration error:', error);
      return NextResponse.json(
        { success: false, error: 'خطأ في إعدادات الإيميل للشركة' },
        { status: 400 }
      );
    }

    // Prepare email options
    const mailOptions = {
      from: `"${emailConfig.from_name}" <${emailConfig.from_email}>`,
      to: recipientEmail,
      subject: subject,
      html: htmlContent,
      attachments: attachments?.map(att => ({
        filename: att.filename,
        content: att.content,
        contentType: att.contentType,
      })),
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);

    // Log email sending for audit purposes
    console.log('Email sent successfully:', {
      messageId: info.messageId,
      from: emailConfig.from_email,
      to: recipientEmail,
      subject: subject,
      companyId: companyId,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      messageId: info.messageId,
      message: 'تم إرسال الإيميل بنجاح',
      sentFrom: emailConfig.from_email,
      sentTo: recipientEmail,
    });

  } catch (error) {
    console.error('Error sending email:', error);
    
    let errorMessage = 'خطأ في إرسال الإيميل';
    if (error instanceof Error) {
      if (error.message.includes('authentication')) {
        errorMessage = 'خطأ في المصادقة - تحقق من بيانات تسجيل الدخول';
      } else if (error.message.includes('connection')) {
        errorMessage = 'خطأ في الاتصال بخادم الإيميل';
      } else if (error.message.includes('recipients')) {
        errorMessage = 'عنوان الإيميل المستلم غير صحيح';
      }
    }

    return NextResponse.json(
      { success: false, error: errorMessage, details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// GET endpoint to test email configuration
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');

    if (!companyId) {
      return NextResponse.json(
        { success: false, error: 'معرف الشركة مطلوب' },
        { status: 400 }
      );
    }

    const emailConfig = await getCompanyEmailConfig(companyId);
    if (!emailConfig) {
      return NextResponse.json(
        { success: false, error: 'لم يتم تكوين إعدادات الإيميل لهذه الشركة' },
        { status: 404 }
      );
    }

    // Test SMTP connection without sending email
    const transporter = nodemailer.createTransport({
      host: emailConfig.smtp_host,
      port: emailConfig.smtp_port,
      secure: emailConfig.smtp_port === 465,
      auth: {
        user: emailConfig.smtp_username,
        pass: emailConfig.smtp_password,
      },
    });

    try {
      await transporter.verify();
      return NextResponse.json({
        success: true,
        message: 'إعدادات الإيميل صحيحة ويمكن الإرسال',
        config: {
          host: emailConfig.smtp_host,
          port: emailConfig.smtp_port,
          from: emailConfig.from_email,
        }
      });
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'فشل في الاتصال بخادم الإيميل', details: error instanceof Error ? error.message : 'Unknown error' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('Error testing email configuration:', error);
    return NextResponse.json(
      { success: false, error: 'خطأ في فحص إعدادات الإيميل' },
      { status: 500 }
    );
  }
}