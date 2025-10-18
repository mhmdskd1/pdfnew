import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const emailSchema = z.object({
  invoiceId: z.string().min(1, 'معرف الفاتورة مطلوب'),
  recipientEmail: z.string().email('البريد الإلكتروني غير صحيح'),
  subject: z.string().min(1, 'موضوع الرسالة مطلوب'),
  message: z.string().min(1, 'نص الرسالة مطلوب'),
  attachPdf: z.boolean().default(true),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate email data
    const validatedData = emailSchema.parse(body);

    // In a real app, you would:
    // 1. Get company email configuration from database
    // 2. Generate PDF if not exists
    // 3. Send email using configured SMTP
    // 4. Update invoice email status

    // Mock email sending
    console.log('Sending email:', validatedData);

    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Mock success response
    return NextResponse.json({
      success: true,
      message: 'تم إرسال الفاتورة بنجاح عبر البريد الإلكتروني',
      sentAt: new Date().toISOString(),
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          error: 'بيانات غير صحيحة', 
          details: error.errors,
          success: false 
        },
        { status: 400 }
      );
    }

    console.error('Email sending error:', error);
    return NextResponse.json(
      { error: 'خطأ في إرسال البريد الإلكتروني', success: false },
      { status: 500 }
    );
  }
}