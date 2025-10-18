import bcrypt from 'bcryptjs';
import { db } from './src/lib/db';
import { users, companies, clients, intermediaries, invoiceTemplates } from './src/lib/db/schema';

async function seed() {
  try {
    console.log('🌱 بدء تشغيل البذور...');

    // إنشاء المستخدم الافتراضي (Admin)
    const hashedPassword = await bcrypt.hash('admin123', 12);
    
    const [adminUser] = await db
      .insert(users)
      .values({
        username: 'admin',
        email: 'admin@invoice-system.com',
        password: hashedPassword,
        fullName: 'مدير النظام',
        role: 'admin',
        permissions: [
          'create_invoices',
          'view_invoices',
          'edit_invoices',
          'delete_invoices',
          'manage_clients',
          'manage_companies',
          'manage_intermediaries',
          'view_reports',
          'manage_finances',
          'manage_users',
          'system_settings'
        ],
        isActive: true,
      })
      .returning();

    console.log('✅ تم إنشاء المستخدم الافتراضي:', adminUser.username);

    // إنشاء موظف تجريبي
    const employeePassword = await bcrypt.hash('employee123', 12);
    
    const [employeeUser] = await db
      .insert(users)
      .values({
        username: 'employee',
        email: 'employee@invoice-system.com',
        password: employeePassword,
        fullName: 'موظف تجريبي',
        role: 'employee',
        permissions: [
          'create_invoices',
          'view_invoices',
          'edit_invoices',
          'manage_clients',
          'view_reports'
        ],
        isActive: true,
      })
      .returning();

    console.log('✅ تم إنشاء الموظف التجريبي:', employeeUser.username);

    // إنشاء شركة تجريبية
    const [testCompany] = await db
      .insert(companies)
      .values({
        userId: adminUser.id,
        name: 'شركة الفواتير التجريبية',
        address: 'أمستردام، هولندا\n1012 JS أمستردام',
        emailInfo: 'info@test-company.nl',
      })
      .returning();

    console.log('✅ تم إنشاء الشركة التجريبية:', testCompany.name);

    // إنشاء عملاء تجريبيين
    const [euClient] = await db
      .insert(clients)
      .values({
        userId: adminUser.id,
        name: 'شركة أوروبية تجريبية',
        address: 'روتردام، هولندا\n3011 AD روتردام',
        email: 'contact@eu-client.nl',
        phone: '+31 10 1234567',
        iban: 'NL91ABNA0417164300',
        btwNumber: 'NL123456789B01',
        kvkNumber: '12345678',
        isEuClient: true,
      })
      .returning();

    const [internationalClient] = await db
      .insert(clients)
      .values({
        userId: adminUser.id,
        name: 'شركة دولية تجريبية',
        address: 'نيويورك، الولايات المتحدة\nNY 10001',
        email: 'contact@international-client.com',
        phone: '+1 212 555 0123',
        iban: 'US12BANK0000000123456789',
        isEuClient: false,
      })
      .returning();

    console.log('✅ تم إنشاء العملاء التجريبيين');

    // إنشاء وسطاء وممولين تجريبيين
    const [intermediary] = await db
      .insert(intermediaries)
      .values({
        userId: adminUser.id,
        name: 'وسيط تجريبي',
        type: 'intermediary',
        email: 'intermediary@test.com',
        phone: '+31 6 12345678',
        initialBalance: 1000,
        currentBalance: 1000,
      })
      .returning();

    const [financer] = await db
      .insert(intermediaries)
      .values({
        userId: adminUser.id,
        name: 'ممول تجريبي',
        type: 'financer',
        email: 'financer@test.com',
        phone: '+31 6 87654321',
        initialBalance: 5000,
        currentBalance: 5000,
      })
      .returning();

    console.log('✅ تم إنشاء الوسطاء والممولين التجريبيين');

    // إنشاء قوالب الفواتير الافتراضية
    const templates = [
      {
        name: 'Classic Template',
        nameAr: 'القالب الكلاسيكي',
        htmlTemplate: `
          <div class="invoice-template">
            <div class="invoice-header">
              <h1>فاتورة</h1>
              <div class="invoice-info">
                <p>رقم الفاتورة: {{invoiceNumber}}</p>
                <p>التاريخ: {{date}}</p>
              </div>
            </div>
            <div class="invoice-details">
              <div class="company-info">
                <h3>{{companyName}}</h3>
                <p>{{companyAddress}}</p>
              </div>
              <div class="client-info">
                <h3>{{clientName}}</h3>
                <p>{{clientAddress}}</p>
              </div>
            </div>
            <div class="invoice-items">
              <table class="invoice-table">
                <thead>
                  <tr>
                    <th>الوصف</th>
                    <th>الكمية</th>
                    <th>السعر</th>
                    <th>المجموع</th>
                  </tr>
                </thead>
                <tbody>
                  {{invoiceItems}}
                </tbody>
              </table>
            </div>
            <div class="invoice-totals">
              <p>المجموع الفرعي: {{subtotal}}</p>
              <p>الضريبة ({{vatRate}}%): {{vatAmount}}</p>
              <p><strong>المجموع الكلي: {{total}}</strong></p>
            </div>
          </div>
        `,
        cssStyles: `
          .invoice-template { font-family: Arial, sans-serif; }
          .invoice-header { border-bottom: 2px solid #333; padding-bottom: 20px; }
          .invoice-table { width: 100%; border-collapse: collapse; }
          .invoice-table th, .invoice-table td { border: 1px solid #ddd; padding: 8px; text-align: right; }
        `,
        isDefault: true,
        isCustom: false,
      },
      {
        name: 'Modern Template',
        nameAr: 'القالب العصري',
        htmlTemplate: `
          <div class="modern-invoice">
            <header class="invoice-header">
              <div class="logo-section">{{companyLogo}}</div>
              <div class="invoice-title">
                <h1>Invoice</h1>
                <h2>{{invoiceNumber}}</h2>
              </div>
            </header>
            <!-- Modern template content -->
          </div>
        `,
        cssStyles: `
          .modern-invoice { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
        `,
        isDefault: false,
        isCustom: false,
      }
    ];

    for (const template of templates) {
      await db.insert(invoiceTemplates).values(template);
    }

    console.log('✅ تم إنشاء قوالب الفواتير الافتراضية');

    console.log('🎉 تم الانتهاء من تشغيل البذور بنجاح!');
    console.log('');
    console.log('معلومات تسجيل الدخول:');
    console.log('- المدير: admin / admin123');
    console.log('- الموظف: employee / employee123');

  } catch (error) {
    console.error('❌ خطأ في تشغيل البذور:', error);
    process.exit(1);
  }
}

// تشغيل البذور
seed()
  .then(() => {
    console.log('تم الانتهاء من البذور');
    process.exit(0);
  })
  .catch((error) => {
    console.error('خطأ:', error);
    process.exit(1);
  });