// قوالب الفواتير الثمانية الافتراضية باللغة العربية

export const invoiceTemplates = {
  // القالب الأول - الكلاسيكي
  classic: {
    id: 1,
    name: 'Classic Template',
    nameAr: 'القالب الكلاسيكي',
    description: 'قالب تقليدي أنيق ومناسب لجميع أنواع الأعمال',
    html: `
      <div class="invoice-classic" dir="rtl">
        <div class="invoice-header">
          <div class="logo-section">
            {{#if companyLogo}}
              <img src="{{companyLogo}}" alt="شعار الشركة" class="company-logo" />
            {{/if}}
          </div>
          <div class="invoice-title">
            <h1>فاتورة</h1>
            <div class="invoice-number">رقم الفاتورة: {{invoiceNumber}}</div>
            <div class="invoice-date">التاريخ: {{invoiceDate}}</div>
          </div>
        </div>

        <div class="invoice-details">
          <div class="from-section">
            <h3>من:</h3>
            <div class="company-info">
              <strong>{{companyName}}</strong><br>
              {{companyAddress}}<br>
              {{#if companyEmail}}البريد: {{companyEmail}}<br>{{/if}}
              {{#if companyPhone}}الهاتف: {{companyPhone}}{{/if}}
            </div>
          </div>
          
          <div class="to-section">
            <h3>إلى:</h3>
            <div class="client-info">
              <strong>{{clientName}}</strong><br>
              {{clientAddress}}<br>
              {{#if clientEmail}}البريد: {{clientEmail}}<br>{{/if}}
              {{#if clientPhone}}الهاتف: {{clientPhone}}{{/if}}
            </div>
          </div>
        </div>

        <div class="invoice-items">
          <table class="items-table">
            <thead>
              <tr>
                <th>الوصف</th>
                <th>الكمية</th>
                <th>السعر الواحد</th>
                <th>المجموع</th>
              </tr>
            </thead>
            <tbody>
              {{#each items}}
              <tr>
                <td>{{description}}</td>
                <td>{{quantity}}</td>
                <td>{{unitPrice}}</td>
                <td>{{total}}</td>
              </tr>
              {{/each}}
            </tbody>
          </table>
        </div>

        <div class="invoice-totals">
          <div class="totals-section">
            <div class="total-row">
              <span>المجموع الفرعي:</span>
              <span>{{subtotal}}</span>
            </div>
            {{#if vatAmount}}
            <div class="total-row">
              <span>ضريبة القيمة المضافة ({{vatRate}}%):</span>
              <span>{{vatAmount}}</span>
            </div>
            {{/if}}
            <div class="total-row final-total">
              <span><strong>المجموع الكلي:</strong></span>
              <span><strong>{{totalAmount}}</strong></span>
            </div>
          </div>
        </div>

        {{#if paymentInfo}}
        <div class="payment-info">
          <h3>معلومات الدفع:</h3>
          <div class="payment-details">
            <p><strong>البنك:</strong> {{paymentInfo.bankName}}</p>
            <p><strong>رقم الحساب:</strong> {{paymentInfo.accountNumber}}</p>
            {{#if paymentInfo.swift}}<p><strong>SWIFT:</strong> {{paymentInfo.swift}}</p>{{/if}}
          </div>
        </div>
        {{/if}}

        {{#if notes}}
        <div class="invoice-notes">
          <h3>ملاحظات:</h3>
          <p>{{notes}}</p>
        </div>
        {{/if}}
      </div>
    `,
    css: `
      .invoice-classic {
        font-family: 'Arial', sans-serif;
        max-width: 800px;
        margin: 0 auto;
        padding: 40px;
        color: #333;
        line-height: 1.6;
        direction: rtl;
      }

      .invoice-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 40px;
        padding-bottom: 20px;
        border-bottom: 3px solid #2c3e50;
      }

      .company-logo {
        max-width: 150px;
        max-height: 80px;
        object-fit: contain;
      }

      .invoice-title h1 {
        font-size: 36px;
        color: #2c3e50;
        margin: 0 0 10px 0;
        font-weight: bold;
      }

      .invoice-number, .invoice-date {
        font-size: 14px;
        color: #666;
        margin-bottom: 5px;
      }

      .invoice-details {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 40px;
        margin-bottom: 40px;
      }

      .from-section h3, .to-section h3 {
        color: #2c3e50;
        font-size: 18px;
        margin-bottom: 10px;
        border-bottom: 1px solid #ddd;
        padding-bottom: 5px;
      }

      .company-info, .client-info {
        font-size: 14px;
        line-height: 1.8;
      }

      .items-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 30px;
        font-size: 14px;
      }

      .items-table th {
        background-color: #2c3e50;
        color: white;
        padding: 12px;
        text-align: right;
        font-weight: bold;
      }

      .items-table td {
        padding: 12px;
        border-bottom: 1px solid #ddd;
        text-align: right;
      }

      .items-table tbody tr:nth-child(even) {
        background-color: #f8f9fa;
      }

      .totals-section {
        max-width: 300px;
        margin-left: auto;
      }

      .total-row {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        border-bottom: 1px solid #eee;
      }

      .final-total {
        font-size: 18px;
        color: #2c3e50;
        border-bottom: 3px double #2c3e50;
        margin-top: 10px;
        padding-top: 15px;
      }

      .payment-info, .invoice-notes {
        margin-top: 30px;
        padding: 20px;
        background-color: #f8f9fa;
        border-right: 4px solid #2c3e50;
      }

      .payment-info h3, .invoice-notes h3 {
        color: #2c3e50;
        margin-bottom: 10px;
      }

      .payment-details p {
        margin: 5px 0;
        font-size: 14px;
      }

      @media print {
        .invoice-classic {
          padding: 20px;
        }
      }
    `
  },

  // القالب الثاني - العصري
  modern: {
    id: 2,
    name: 'Modern Template',
    nameAr: 'القالب العصري',
    description: 'تصميم عصري بألوان متدرجة ومظهر احترافي',
    html: `
      <div class="invoice-modern" dir="rtl">
        <div class="header-gradient">
          <div class="header-content">
            <div class="logo-section">
              {{#if companyLogo}}
                <img src="{{companyLogo}}" alt="شعار الشركة" class="company-logo" />
              {{/if}}
            </div>
            <div class="invoice-info">
              <h1>فاتورة</h1>
              <div class="invoice-meta">
                <span class="invoice-number">{{invoiceNumber}}</span>
                <span class="invoice-date">{{invoiceDate}}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="content-section">
          <div class="parties-info">
            <div class="party-card from-card">
              <div class="card-header">
                <h3>من</h3>
              </div>
              <div class="card-content">
                <strong>{{companyName}}</strong><br>
                {{companyAddress}}<br>
                {{#if companyEmail}}{{companyEmail}}<br>{{/if}}
                {{#if companyPhone}}{{companyPhone}}{{/if}}
              </div>
            </div>
            
            <div class="party-card to-card">
              <div class="card-header">
                <h3>إلى</h3>
              </div>
              <div class="card-content">
                <strong>{{clientName}}</strong><br>
                {{clientAddress}}<br>
                {{#if clientEmail}}{{clientEmail}}<br>{{/if}}
                {{#if clientPhone}}{{clientPhone}}{{/if}}
              </div>
            </div>
          </div>

          <div class="items-section">
            <div class="section-header">
              <h3>تفاصيل الفاتورة</h3>
            </div>
            <table class="modern-table">
              <thead>
                <tr>
                  <th>الوصف</th>
                  <th>الكمية</th>
                  <th>السعر</th>
                  <th>المجموع</th>
                </tr>
              </thead>
              <tbody>
                {{#each items}}
                <tr>
                  <td>{{description}}</td>
                  <td>{{quantity}}</td>
                  <td>{{unitPrice}}</td>
                  <td>{{total}}</td>
                </tr>
                {{/each}}
              </tbody>
            </table>
          </div>

          <div class="totals-modern">
            <div class="totals-card">
              <div class="total-line">
                <span>المجموع الفرعي</span>
                <span>{{subtotal}}</span>
              </div>
              {{#if vatAmount}}
              <div class="total-line">
                <span>ض.ق.م ({{vatRate}}%)</span>
                <span>{{vatAmount}}</span>
              </div>
              {{/if}}
              <div class="total-line final">
                <span>المجموع الكلي</span>
                <span>{{totalAmount}}</span>
              </div>
            </div>
          </div>
        </div>

        {{#if paymentInfo}}
        <div class="footer-section">
          <div class="payment-card">
            <h3>معلومات الدفع</h3>
            <div class="payment-grid">
              <div><strong>البنك:</strong> {{paymentInfo.bankName}}</div>
              <div><strong>الحساب:</strong> {{paymentInfo.accountNumber}}</div>
            </div>
          </div>
        </div>
        {{/if}}
      </div>
    `,
    css: `
      .invoice-modern {
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        max-width: 850px;
        margin: 0 auto;
        background: #fff;
        direction: rtl;
        box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        overflow: hidden;
      }

      .header-gradient {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 40px;
      }

      .header-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .company-logo {
        max-width: 120px;
        max-height: 60px;
        filter: brightness(0) invert(1);
      }

      .invoice-info h1 {
        font-size: 42px;
        margin: 0 0 10px 0;
        font-weight: 300;
        text-shadow: 0 2px 4px rgba(0,0,0,0.3);
      }

      .invoice-meta {
        display: flex;
        gap: 20px;
        font-size: 16px;
        opacity: 0.9;
      }

      .content-section {
        padding: 40px;
      }

      .parties-info {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 30px;
        margin-bottom: 40px;
      }

      .party-card {
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      }

      .card-header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 15px 20px;
      }

      .card-header h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
      }

      .card-content {
        padding: 20px;
        font-size: 14px;
        line-height: 1.8;
      }

      .section-header {
        margin-bottom: 20px;
        padding-bottom: 10px;
        border-bottom: 2px solid #667eea;
      }

      .section-header h3 {
        color: #667eea;
        font-size: 20px;
        margin: 0;
      }

      .modern-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 30px;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      }

      .modern-table th {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 16px;
        text-align: right;
        font-weight: 600;
      }

      .modern-table td {
        padding: 16px;
        border-bottom: 1px solid #f0f0f0;
        text-align: right;
      }

      .modern-table tbody tr:hover {
        background-color: #f8f9ff;
      }

      .totals-modern {
        display: flex;
        justify-content: flex-end;
        margin-bottom: 30px;
      }

      .totals-card {
        background: #f8f9ff;
        border: 1px solid #e0e6ff;
        border-radius: 8px;
        padding: 25px;
        min-width: 300px;
      }

      .total-line {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        font-size: 16px;
      }

      .total-line.final {
        border-top: 2px solid #667eea;
        margin-top: 15px;
        padding-top: 15px;
        font-weight: bold;
        font-size: 18px;
        color: #667eea;
      }

      .footer-section {
        background: #f8f9fa;
        padding: 30px 40px;
        border-top: 1px solid #e0e0e0;
      }

      .payment-card h3 {
        color: #667eea;
        margin-bottom: 15px;
      }

      .payment-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 15px;
        font-size: 14px;
      }

      @media print {
        .invoice-modern {
          box-shadow: none;
        }
        .header-gradient, .card-header {
          background: #333 !important;
          -webkit-print-color-adjust: exact;
        }
      }
    `
  },

  // القالب الثالث - المهني
  professional: {
    id: 3,
    name: 'Professional Template',
    nameAr: 'القالب المهني',
    description: 'تصميم مهني بخطوط واضحة ومناسب للشركات الكبيرة',
    html: `
      <div class="invoice-professional" dir="rtl">
        <header class="invoice-header">
          <div class="header-top">
            <div class="company-section">
              {{#if companyLogo}}
                <img src="{{companyLogo}}" alt="شعار الشركة" class="logo" />
              {{/if}}
              <div class="company-details">
                <h2>{{companyName}}</h2>
                <address>{{companyAddress}}</address>
              </div>
            </div>
            <div class="invoice-meta">
              <h1 class="invoice-title">فاتورة</h1>
              <table class="meta-table">
                <tr>
                  <td>رقم الفاتورة:</td>
                  <td><strong>{{invoiceNumber}}</strong></td>
                </tr>
                <tr>
                  <td>تاريخ الإصدار:</td>
                  <td>{{invoiceDate}}</td>
                </tr>
                {{#if dueDate}}
                <tr>
                  <td>تاريخ الاستحقاق:</td>
                  <td>{{dueDate}}</td>
                </tr>
                {{/if}}
              </table>
            </div>
          </div>
        </header>

        <section class="billing-section">
          <div class="billing-details">
            <div class="bill-to">
              <h3>فاتورة إلى:</h3>
              <div class="client-details">
                <strong>{{clientName}}</strong><br>
                {{clientAddress}}<br>
                {{#if clientEmail}}<br>البريد الإلكتروني: {{clientEmail}}{{/if}}
                {{#if clientPhone}}<br>الهاتف: {{clientPhone}}{{/if}}
                {{#if clientVatNumber}}<br>الرقم الضريبي: {{clientVatNumber}}{{/if}}
              </div>
            </div>
          </div>
        </section>

        <section class="items-section">
          <table class="professional-table">
            <thead>
              <tr>
                <th class="item-desc">الوصف</th>
                <th class="item-qty">الكمية</th>
                <th class="item-rate">السعر الواحد</th>
                <th class="item-total">المجموع</th>
              </tr>
            </thead>
            <tbody>
              {{#each items}}
              <tr>
                <td class="item-desc">
                  <strong>{{description}}</strong>
                  {{#if details}}<br><small>{{details}}</small>{{/if}}
                </td>
                <td class="item-qty">{{quantity}}</td>
                <td class="item-rate">{{unitPrice}}</td>
                <td class="item-total">{{total}}</td>
              </tr>
              {{/each}}
            </tbody>
          </table>
        </section>

        <section class="summary-section">
          <div class="summary-table">
            <table class="totals-table">
              <tr>
                <td>المجموع الفرعي:</td>
                <td>{{subtotal}}</td>
              </tr>
              {{#if discountAmount}}
              <tr>
                <td>الخصم:</td>
                <td>-{{discountAmount}}</td>
              </tr>
              {{/if}}
              {{#if vatAmount}}
              <tr>
                <td>ضريبة القيمة المضافة ({{vatRate}}%):</td>
                <td>{{vatAmount}}</td>
              </tr>
              {{/if}}
              <tr class="total-row">
                <td><strong>المجموع الكلي:</strong></td>
                <td><strong>{{totalAmount}}</strong></td>
              </tr>
            </table>
          </div>
        </section>

        {{#if paymentInfo}}
        <section class="payment-section">
          <h3>تفاصيل الدفع</h3>
          <div class="payment-details">
            <div class="payment-method">
              <strong>طريقة الدفع:</strong> تحويل بنكي<br>
              <strong>البنك:</strong> {{paymentInfo.bankName}}<br>
              <strong>رقم الحساب:</strong> {{paymentInfo.accountNumber}}<br>
              {{#if paymentInfo.swift}}<strong>رمز SWIFT:</strong> {{paymentInfo.swift}}<br>{{/if}}
            </div>
          </div>
        </section>
        {{/if}}

        {{#if terms}}
        <section class="terms-section">
          <h3>الأحكام والشروط</h3>
          <p>{{terms}}</p>
        </section>
        {{/if}}

        <footer class="invoice-footer">
          <p>شكراً لكم على تعاملكم معنا</p>
        </footer>
      </div>
    `,
    css: `
      .invoice-professional {
        font-family: 'Times New Roman', serif;
        max-width: 850px;
        margin: 0 auto;
        padding: 50px;
        color: #2c3e50;
        background: #fff;
        direction: rtl;
      }

      .invoice-header {
        margin-bottom: 40px;
        padding-bottom: 30px;
        border-bottom: 2px solid #34495e;
      }

      .header-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
      }

      .company-section {
        display: flex;
        align-items: flex-start;
        gap: 20px;
      }

      .logo {
        max-width: 100px;
        max-height: 80px;
        object-fit: contain;
      }

      .company-details h2 {
        margin: 0 0 10px 0;
        font-size: 24px;
        color: #2c3e50;
        font-weight: bold;
      }

      .company-details address {
        font-style: normal;
        line-height: 1.6;
        color: #666;
      }

      .invoice-title {
        font-size: 36px;
        color: #2c3e50;
        margin: 0 0 20px 0;
        text-align: center;
        font-weight: bold;
      }

      .meta-table {
        border-collapse: collapse;
      }

      .meta-table td {
        padding: 5px 15px 5px 0;
        border: none;
        font-size: 14px;
      }

      .meta-table td:first-child {
        color: #666;
      }

      .billing-section {
        margin-bottom: 40px;
      }

      .bill-to h3 {
        color: #2c3e50;
        font-size: 18px;
        margin-bottom: 15px;
        padding-bottom: 8px;
        border-bottom: 1px solid #bdc3c7;
      }

      .client-details {
        font-size: 14px;
        line-height: 1.8;
        color: #2c3e50;
      }

      .professional-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 30px;
        border: 1px solid #bdc3c7;
      }

      .professional-table th {
        background-color: #34495e;
        color: white;
        padding: 15px 12px;
        text-align: right;
        font-weight: bold;
        font-size: 14px;
      }

      .professional-table td {
        padding: 12px;
        border-bottom: 1px solid #ecf0f1;
        font-size: 14px;
        vertical-align: top;
      }

      .item-desc { width: 50%; }
      .item-qty { width: 15%; text-align: center; }
      .item-rate { width: 15%; text-align: left; }
      .item-total { width: 20%; text-align: left; font-weight: bold; }

      .professional-table tbody tr:nth-child(even) {
        background-color: #f8f9fa;
      }

      .summary-section {
        display: flex;
        justify-content: flex-end;
        margin-bottom: 40px;
      }

      .summary-table {
        min-width: 350px;
      }

      .totals-table {
        width: 100%;
        border-collapse: collapse;
      }

      .totals-table td {
        padding: 10px 15px;
        border-bottom: 1px solid #ecf0f1;
        font-size: 16px;
      }

      .totals-table td:first-child {
        text-align: right;
        color: #666;
      }

      .totals-table td:last-child {
        text-align: left;
        font-weight: bold;
      }

      .total-row {
        border-top: 2px solid #34495e;
        background-color: #f8f9fa;
      }

      .total-row td {
        font-size: 18px;
        color: #2c3e50;
        padding: 15px;
      }

      .payment-section, .terms-section {
        margin-bottom: 30px;
        padding: 25px;
        background-color: #f8f9fa;
        border-right: 4px solid #34495e;
      }

      .payment-section h3, .terms-section h3 {
        color: #2c3e50;
        margin-bottom: 15px;
        font-size: 18px;
      }

      .payment-details {
        font-size: 14px;
        line-height: 1.8;
      }

      .invoice-footer {
        text-align: center;
        margin-top: 40px;
        padding-top: 30px;
        border-top: 1px solid #bdc3c7;
        color: #666;
        font-style: italic;
      }

      @media print {
        .invoice-professional {
          padding: 30px;
        }
        .professional-table th {
          background-color: #333 !important;
          -webkit-print-color-adjust: exact;
        }
      }
    `
  },

  // القالب الرابع - البسيط
  simple: {
    id: 4,
    name: 'Simple Template',
    nameAr: 'القالب البسيط',
    description: 'تصميم بسيط وواضح بدون تعقيدات',
    html: `
      <div class="invoice-simple" dir="rtl">
        <div class="simple-header">
          {{#if companyLogo}}
            <img src="{{companyLogo}}" alt="شعار الشركة" class="simple-logo" />
          {{/if}}
          <h1>فاتورة</h1>
        </div>

        <div class="simple-info">
          <div class="invoice-details">
            <p><strong>رقم الفاتورة:</strong> {{invoiceNumber}}</p>
            <p><strong>التاريخ:</strong> {{invoiceDate}}</p>
          </div>
        </div>

        <div class="simple-parties">
          <div class="simple-from">
            <h3>من:</h3>
            <p><strong>{{companyName}}</strong></p>
            <p>{{companyAddress}}</p>
            {{#if companyEmail}}<p>{{companyEmail}}</p>{{/if}}
          </div>
          
          <div class="simple-to">
            <h3>إلى:</h3>
            <p><strong>{{clientName}}</strong></p>
            <p>{{clientAddress}}</p>
            {{#if clientEmail}}<p>{{clientEmail}}</p>{{/if}}
          </div>
        </div>

        <div class="simple-items">
          <table class="simple-table">
            <thead>
              <tr>
                <th>الوصف</th>
                <th>الكمية</th>
                <th>السعر</th>
                <th>المجموع</th>
              </tr>
            </thead>
            <tbody>
              {{#each items}}
              <tr>
                <td>{{description}}</td>
                <td>{{quantity}}</td>
                <td>{{unitPrice}}</td>
                <td>{{total}}</td>
              </tr>
              {{/each}}
            </tbody>
          </table>
        </div>

        <div class="simple-totals">
          <p>المجموع الفرعي: <span>{{subtotal}}</span></p>
          {{#if vatAmount}}<p>الضريبة: <span>{{vatAmount}}</span></p>{{/if}}
          <p class="simple-total"><strong>المجموع الكلي: <span>{{totalAmount}}</span></strong></p>
        </div>

        {{#if paymentInfo}}
        <div class="simple-payment">
          <h3>معلومات الدفع</h3>
          <p>البنك: {{paymentInfo.bankName}}</p>
          <p>الحساب: {{paymentInfo.accountNumber}}</p>
        </div>
        {{/if}}
      </div>
    `,
    css: `
      .invoice-simple {
        font-family: Arial, sans-serif;
        max-width: 700px;
        margin: 0 auto;
        padding: 40px;
        color: #333;
        direction: rtl;
        border: 1px solid #ddd;
      }

      .simple-header {
        text-align: center;
        margin-bottom: 30px;
        padding-bottom: 20px;
        border-bottom: 1px solid #ddd;
      }

      .simple-logo {
        max-width: 120px;
        max-height: 60px;
        margin-bottom: 15px;
        display: block;
        margin-left: auto;
        margin-right: auto;
      }

      .simple-header h1 {
        font-size: 28px;
        margin: 0;
        color: #333;
      }

      .simple-info {
        margin-bottom: 25px;
      }

      .simple-info p {
        margin: 5px 0;
        font-size: 14px;
      }

      .simple-parties {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 30px;
        margin-bottom: 30px;
      }

      .simple-from h3, .simple-to h3 {
        margin-bottom: 10px;
        color: #333;
        font-size: 16px;
      }

      .simple-from p, .simple-to p {
        margin: 3px 0;
        font-size: 14px;
        line-height: 1.4;
      }

      .simple-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 25px;
      }

      .simple-table th, .simple-table td {
        border: 1px solid #ddd;
        padding: 10px;
        text-align: right;
        font-size: 14px;
      }

      .simple-table th {
        background-color: #f5f5f5;
        font-weight: bold;
      }

      .simple-totals {
        text-align: left;
        margin-bottom: 25px;
        border-top: 1px solid #ddd;
        padding-top: 15px;
      }

      .simple-totals p {
        margin: 8px 0;
        display: flex;
        justify-content: space-between;
        font-size: 14px;
      }

      .simple-total {
        border-top: 1px solid #333;
        padding-top: 10px;
        margin-top: 15px !important;
        font-size: 16px !important;
      }

      .simple-payment {
        background-color: #f9f9f9;
        padding: 15px;
        border: 1px solid #ddd;
      }

      .simple-payment h3 {
        margin-bottom: 10px;
        color: #333;
        font-size: 16px;
      }

      .simple-payment p {
        margin: 5px 0;
        font-size: 14px;
      }

      @media print {
        .invoice-simple {
          border: none;
          padding: 20px;
        }
      }
    `
  },

  // القالب الخامس - الأنيق
  elegant: {
    id: 5,
    name: 'Elegant Template',
    nameAr: 'القالب الأنيق',
    description: 'تصميم أنيق بخطوط مميزة ولمسات فنية',
    html: `
      <div class="invoice-elegant" dir="rtl">
        <div class="elegant-header">
          <div class="header-decoration"></div>
          <div class="header-content">
            {{#if companyLogo}}
              <img src="{{companyLogo}}" alt="شعار الشركة" class="elegant-logo" />
            {{/if}}
            <div class="title-section">
              <h1>فاتورة</h1>
              <div class="ornament">❋</div>
            </div>
          </div>
        </div>

        <div class="elegant-meta">
          <div class="meta-item">
            <span class="meta-label">رقم الفاتورة</span>
            <span class="meta-value">{{invoiceNumber}}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">تاريخ الإصدار</span>
            <span class="meta-value">{{invoiceDate}}</span>
          </div>
        </div>

        <div class="elegant-parties">
          <div class="party-section">
            <div class="party-header">
              <div class="party-ornament">◆</div>
              <h3>صادر من</h3>
            </div>
            <div class="party-content">
              <div class="company-name">{{companyName}}</div>
              <div class="company-address">{{companyAddress}}</div>
              {{#if companyEmail}}<div class="contact-info">✉ {{companyEmail}}</div>{{/if}}
              {{#if companyPhone}}<div class="contact-info">☎ {{companyPhone}}</div>{{/if}}
            </div>
          </div>

          <div class="party-section">
            <div class="party-header">
              <div class="party-ornament">◆</div>
              <h3>فاتورة إلى</h3>
            </div>
            <div class="party-content">
              <div class="client-name">{{clientName}}</div>
              <div class="client-address">{{clientAddress}}</div>
              {{#if clientEmail}}<div class="contact-info">✉ {{clientEmail}}</div>{{/if}}
              {{#if clientPhone}}<div class="contact-info">☎ {{clientPhone}}</div>{{/if}}
            </div>
          </div>
        </div>

        <div class="elegant-items">
          <div class="items-header">
            <h3>تفاصيل الخدمات</h3>
            <div class="header-line"></div>
          </div>
          
          <table class="elegant-table">
            <thead>
              <tr>
                <th>الوصف</th>
                <th>الكمية</th>
                <th>السعر الواحد</th>
                <th>المجموع</th>
              </tr>
            </thead>
            <tbody>
              {{#each items}}
              <tr>
                <td class="item-description">{{description}}</td>
                <td class="item-quantity">{{quantity}}</td>
                <td class="item-price">{{unitPrice}}</td>
                <td class="item-total">{{total}}</td>
              </tr>
              {{/each}}
            </tbody>
          </table>
        </div>

        <div class="elegant-summary">
          <div class="summary-decoration"></div>
          <div class="summary-content">
            <div class="summary-row">
              <span>المجموع الفرعي</span>
              <span>{{subtotal}}</span>
            </div>
            {{#if vatAmount}}
            <div class="summary-row">
              <span>ضريبة القيمة المضافة</span>
              <span>{{vatAmount}}</span>
            </div>
            {{/if}}
            <div class="summary-divider"></div>
            <div class="summary-row total-row">
              <span>المجموع الكلي</span>
              <span>{{totalAmount}}</span>
            </div>
          </div>
        </div>

        {{#if paymentInfo}}
        <div class="elegant-payment">
          <div class="payment-header">
            <h3>تفاصيل الدفع</h3>
            <div class="payment-ornament">※</div>
          </div>
          <div class="payment-content">
            <div class="payment-info">
              <span>البنك:</span>
              <span>{{paymentInfo.bankName}}</span>
            </div>
            <div class="payment-info">
              <span>رقم الحساب:</span>
              <span>{{paymentInfo.accountNumber}}</span>
            </div>
          </div>
        </div>
        {{/if}}

        <div class="elegant-footer">
          <div class="footer-ornament">❋ ❋ ❋</div>
          <p>شكراً لثقتكم واختياركم لخدماتنا</p>
        </div>
      </div>
    `,
    css: `
      .invoice-elegant {
        font-family: 'Georgia', serif;
        max-width: 800px;
        margin: 0 auto;
        padding: 50px;
        color: #2c3e50;
        background: #fff;
        direction: rtl;
        position: relative;
      }

      .elegant-header {
        position: relative;
        text-align: center;
        margin-bottom: 40px;
        padding-bottom: 30px;
      }

      .header-decoration {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: linear-gradient(to left, #d4a574, #8b4513, #d4a574);
      }

      .header-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 20px;
      }

      .elegant-logo {
        max-width: 100px;
        max-height: 80px;
        object-fit: contain;
        border-radius: 5px;
      }

      .title-section h1 {
        font-size: 42px;
        color: #8b4513;
        margin: 0;
        font-weight: normal;
        letter-spacing: 2px;
      }

      .ornament {
        font-size: 24px;
        color: #d4a574;
        margin-top: 10px;
      }

      .elegant-meta {
        display: flex;
        justify-content: space-between;
        margin-bottom: 40px;
        padding: 20px;
        background: linear-gradient(135deg, #f8f6f0, #f5f3ed);
        border-radius: 8px;
        border: 1px solid #e8e3d3;
      }

      .meta-item {
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .meta-label {
        font-size: 12px;
        color: #8b4513;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 5px;
      }

      .meta-value {
        font-size: 16px;
        font-weight: bold;
        color: #2c3e50;
      }

      .elegant-parties {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 40px;
        margin-bottom: 40px;
      }

      .party-header {
        display: flex;
        align-items: center;
        margin-bottom: 15px;
        padding-bottom: 10px;
        border-bottom: 1px solid #d4a574;
      }

      .party-ornament {
        color: #d4a574;
        margin-left: 10px;
        font-size: 14px;
      }

      .party-header h3 {
        color: #8b4513;
        font-size: 18px;
        margin: 0;
        font-weight: normal;
      }

      .company-name, .client-name {
        font-size: 18px;
        font-weight: bold;
        color: #2c3e50;
        margin-bottom: 8px;
      }

      .company-address, .client-address {
        font-size: 14px;
        color: #666;
        line-height: 1.6;
        margin-bottom: 8px;
      }

      .contact-info {
        font-size: 13px;
        color: #8b4513;
        margin: 3px 0;
      }

      .items-header {
        position: relative;
        margin-bottom: 25px;
        text-align: center;
      }

      .items-header h3 {
        color: #8b4513;
        font-size: 20px;
        margin: 0;
        font-weight: normal;
      }

      .header-line {
        height: 1px;
        background: linear-gradient(to left, transparent, #d4a574, transparent);
        margin-top: 10px;
      }

      .elegant-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 30px;
        background: #fff;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      }

      .elegant-table th {
        background: linear-gradient(135deg, #8b4513, #a0522d);
        color: white;
        padding: 15px 12px;
        text-align: right;
        font-weight: normal;
        font-size: 14px;
        letter-spacing: 1px;
      }

      .elegant-table td {
        padding: 12px;
        border-bottom: 1px solid #f0ede5;
        font-size: 14px;
      }

      .elegant-table tbody tr:nth-child(even) {
        background: #faf9f7;
      }

      .elegant-table tbody tr:hover {
        background: #f5f3ed;
      }

      .item-description {
        color: #2c3e50;
        font-weight: 500;
      }

      .item-quantity, .item-price, .item-total {
        text-align: center;
        color: #666;
      }

      .item-total {
        font-weight: bold;
        color: #8b4513;
      }

      .elegant-summary {
        position: relative;
        margin-bottom: 40px;
      }

      .summary-decoration {
        position: absolute;
        top: -10px;
        right: 0;
        left: 0;
        height: 2px;
        background: linear-gradient(to left, #d4a574, #8b4513, #d4a574);
      }

      .summary-content {
        background: linear-gradient(135deg, #f8f6f0, #f5f3ed);
        padding: 25px;
        border-radius: 8px;
        border: 1px solid #e8e3d3;
        max-width: 350px;
        margin-left: auto;
      }

      .summary-row {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        font-size: 16px;
      }

      .summary-divider {
        height: 1px;
        background: linear-gradient(to left, transparent, #d4a574, transparent);
        margin: 15px 0;
      }

      .total-row {
        font-weight: bold;
        font-size: 18px;
        color: #8b4513;
        padding-top: 15px;
      }

      .elegant-payment {
        background: linear-gradient(135deg, #f8f6f0, #f5f3ed);
        padding: 25px;
        border-radius: 8px;
        border: 1px solid #e8e3d3;
        margin-bottom: 30px;
      }

      .payment-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 15px;
        padding-bottom: 10px;
        border-bottom: 1px solid #d4a574;
      }

      .payment-header h3 {
        color: #8b4513;
        margin: 0;
        font-size: 18px;
        font-weight: normal;
      }

      .payment-ornament {
        color: #d4a574;
        font-size: 16px;
      }

      .payment-info {
        display: flex;
        justify-content: space-between;
        padding: 5px 0;
        font-size: 14px;
      }

      .payment-info span:first-child {
        color: #666;
      }

      .payment-info span:last-child {
        color: #2c3e50;
        font-weight: 500;
      }

      .elegant-footer {
        text-align: center;
        margin-top: 40px;
        padding-top: 30px;
        border-top: 1px solid #e8e3d3;
      }

      .footer-ornament {
        color: #d4a574;
        font-size: 18px;
        margin-bottom: 10px;
      }

      .elegant-footer p {
        color: #8b4513;
        font-style: italic;
        font-size: 16px;
        margin: 0;
      }

      @media print {
        .invoice-elegant {
          padding: 30px;
        }
        .elegant-table th {
          background: #333 !important;
          -webkit-print-color-adjust: exact;
        }
      }
    `
  }
};

  // القالب السادس - الملون
  colorful: {
    id: 6,
    name: 'Colorful Template',
    nameAr: 'القالب الملون',
    description: 'تصميم ملون وحيوي مناسب للشركات الإبداعية',
    html: `
      <div class="invoice-colorful" dir="rtl">
        <div class="colorful-header">
          <div class="rainbow-bar"></div>
          <div class="header-main">
            {{#if companyLogo}}
              <img src="{{companyLogo}}" alt="شعار الشركة" class="colorful-logo" />
            {{/if}}
            <div class="title-colorful">
              <h1>فاتورة</h1>
              <div class="invoice-badge">{{invoiceNumber}}</div>
            </div>
          </div>
          <div class="date-badge">{{invoiceDate}}</div>
        </div>

        <div class="colorful-content">
          <div class="info-cards">
            <div class="info-card from-card">
              <div class="card-icon">🏢</div>
              <h3>من</h3>
              <div class="card-details">
                <strong>{{companyName}}</strong><br>
                {{companyAddress}}<br>
                {{#if companyEmail}}📧 {{companyEmail}}<br>{{/if}}
                {{#if companyPhone}}📞 {{companyPhone}}{{/if}}
              </div>
            </div>

            <div class="info-card to-card">
              <div class="card-icon">👤</div>
              <h3>إلى</h3>
              <div class="card-details">
                <strong>{{clientName}}</strong><br>
                {{clientAddress}}<br>
                {{#if clientEmail}}📧 {{clientEmail}}<br>{{/if}}
                {{#if clientPhone}}📞 {{clientPhone}}{{/if}}
              </div>
            </div>
          </div>

          <div class="items-colorful">
            <div class="section-title">
              <span class="title-icon">📋</span>
              <h3>تفاصيل الفاتورة</h3>
            </div>
            
            <table class="colorful-table">
              <thead>
                <tr>
                  <th>الوصف</th>
                  <th>الكمية</th>
                  <th>السعر</th>
                  <th>المجموع</th>
                </tr>
              </thead>
              <tbody>
                {{#each items}}
                <tr>
                  <td>{{description}}</td>
                  <td>{{quantity}}</td>
                  <td>{{unitPrice}}</td>
                  <td>{{total}}</td>
                </tr>
                {{/each}}
              </tbody>
            </table>
          </div>

          <div class="totals-colorful">
            <div class="totals-card">
              <div class="card-header">💰 الملخص المالي</div>
              <div class="total-item">
                <span>المجموع الفرعي</span>
                <span class="amount">{{subtotal}}</span>
              </div>
              {{#if vatAmount}}
              <div class="total-item">
                <span>الضريبة ({{vatRate}}%)</span>
                <span class="amount">{{vatAmount}}</span>
              </div>
              {{/if}}
              <div class="total-final">
                <span>المجموع الكلي</span>
                <span class="final-amount">{{totalAmount}}</span>
              </div>
            </div>
          </div>

          {{#if paymentInfo}}
          <div class="payment-colorful">
            <div class="payment-header">
              <span class="payment-icon">💳</span>
              <h3>معلومات الدفع</h3>
            </div>
            <div class="payment-grid">
              <div class="payment-item">
                <span class="label">البنك:</span>
                <span class="value">{{paymentInfo.bankName}}</span>
              </div>
              <div class="payment-item">
                <span class="label">الحساب:</span>
                <span class="value">{{paymentInfo.accountNumber}}</span>
              </div>
            </div>
          </div>
          {{/if}}
        </div>

        <div class="colorful-footer">
          <div class="rainbow-bar small"></div>
          <p>شكراً لاختياركم خدماتنا ✨</p>
        </div>
      </div>
    `,
    css: `
      .invoice-colorful {
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        max-width: 850px;
        margin: 0 auto;
        background: #fff;
        direction: rtl;
        overflow: hidden;
        border-radius: 15px;
        box-shadow: 0 15px 35px rgba(0,0,0,0.1);
      }

      .rainbow-bar {
        height: 8px;
        background: linear-gradient(90deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4, #ffeaa7, #dda0dd, #ff6b6b);
        background-size: 200% 100%;
        animation: rainbow 3s linear infinite;
      }

      .rainbow-bar.small {
        height: 4px;
      }

      @keyframes rainbow {
        0% { background-position: 0% 50%; }
        100% { background-position: 200% 50%; }
      }

      .colorful-header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        position: relative;
      }

      .header-main {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 30px 40px;
      }

      .colorful-logo {
        max-width: 100px;
        max-height: 60px;
        filter: brightness(0) invert(1);
        border-radius: 8px;
      }

      .title-colorful h1 {
        font-size: 36px;
        margin: 0 0 10px 0;
        text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
      }

      .invoice-badge {
        background: rgba(255,255,255,0.2);
        padding: 8px 16px;
        border-radius: 20px;
        font-size: 14px;
        display: inline-block;
        backdrop-filter: blur(10px);
      }

      .date-badge {
        position: absolute;
        top: 20px;
        left: 40px;
        background: #ff6b6b;
        color: white;
        padding: 8px 15px;
        border-radius: 15px;
        font-size: 12px;
        font-weight: bold;
      }

      .colorful-content {
        padding: 40px;
      }

      .info-cards {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 25px;
        margin-bottom: 35px;
      }

      .info-card {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        color: white;
        padding: 25px;
        border-radius: 15px;
        position: relative;
        overflow: hidden;
      }

      .to-card {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }

      .card-icon {
        font-size: 24px;
        margin-bottom: 10px;
      }

      .info-card h3 {
        margin: 0 0 15px 0;
        font-size: 18px;
      }

      .card-details {
        font-size: 14px;
        line-height: 1.6;
      }

      .section-title {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 20px;
      }

      .title-icon {
        font-size: 24px;
      }

      .section-title h3 {
        color: #2c3e50;
        font-size: 20px;
        margin: 0;
      }

      .colorful-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 30px;
        border-radius: 10px;
        overflow: hidden;
        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
      }

      .colorful-table th {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 15px;
        text-align: right;
        font-weight: 600;
      }

      .colorful-table td {
        padding: 15px;
        border-bottom: 1px solid #f0f0f0;
        text-align: right;
      }

      .colorful-table tbody tr:nth-child(even) {
        background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
        background-size: 200% 100%;
        opacity: 0.1;
      }

      .colorful-table tbody tr:hover {
        background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
        background-size: 200% 100%;
        opacity: 0.3;
      }

      .totals-colorful {
        display: flex;
        justify-content: flex-end;
        margin-bottom: 30px;
      }

      .totals-card {
        background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
        color: white;
        border-radius: 15px;
        padding: 25px;
        min-width: 300px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.1);
      }

      .card-header {
        font-size: 18px;
        font-weight: bold;
        margin-bottom: 20px;
        text-align: center;
      }

      .total-item {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        font-size: 16px;
      }

      .total-final {
        border-top: 2px solid rgba(255,255,255,0.3);
        margin-top: 15px;
        padding-top: 15px;
        display: flex;
        justify-content: space-between;
        font-weight: bold;
        font-size: 18px;
      }

      .payment-colorful {
        background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
        border-radius: 15px;
        padding: 25px;
        margin-bottom: 30px;
      }

      .payment-header {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 20px;
      }

      .payment-icon {
        font-size: 24px;
      }

      .payment-header h3 {
        color: #2c3e50;
        margin: 0;
        font-size: 18px;
      }

      .payment-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 15px;
      }

      .payment-item {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }

      .label {
        font-size: 14px;
        color: #666;
        font-weight: 600;
      }

      .value {
        font-size: 16px;
        color: #2c3e50;
        font-weight: bold;
      }

      .colorful-footer {
        text-align: center;
        padding: 20px;
        background: #f8f9fa;
      }

      .colorful-footer p {
        margin: 10px 0 0 0;
        color: #2c3e50;
        font-size: 16px;
        font-weight: 500;
      }

      @media print {
        .invoice-colorful {
          box-shadow: none;
          border-radius: 0;
        }
        .rainbow-bar {
          animation: none;
          background: #333;
        }
        .colorful-table th, .info-card, .totals-card {
          background: #333 !important;
          -webkit-print-color-adjust: exact;
        }
      }
    `
  },

  // القالب السابع - المتقدم
  advanced: {
    id: 7,
    name: 'Advanced Template',
    nameAr: 'القالب المتقدم',
    description: 'قالب متقدم مع عناصر تفاعلية ومتطورة',
    html: `
      <div class="invoice-advanced" dir="rtl">
        <div class="advanced-header">
          <div class="header-bg"></div>
          <div class="header-overlay">
            <div class="company-section">
              {{#if companyLogo}}
                <div class="logo-container">
                  <img src="{{companyLogo}}" alt="شعار الشركة" class="advanced-logo" />
                </div>
              {{/if}}
              <div class="company-info">
                <h2>{{companyName}}</h2>
                <p>{{companyAddress}}</p>
              </div>
            </div>
            <div class="invoice-section">
              <h1>فاتورة</h1>
              <div class="invoice-details">
                <div class="detail-item">
                  <span class="detail-label">الرقم</span>
                  <span class="detail-value">{{invoiceNumber}}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">التاريخ</span>
                  <span class="detail-value">{{invoiceDate}}</span>
                </div>
                {{#if dueDate}}
                <div class="detail-item">
                  <span class="detail-label">الاستحقاق</span>
                  <span class="detail-value">{{dueDate}}</span>
                </div>
                {{/if}}
              </div>
            </div>
          </div>
        </div>

        <div class="advanced-body">
          <div class="client-section">
            <div class="section-header">
              <div class="section-icon">👤</div>
              <h3>معلومات العميل</h3>
            </div>
            <div class="client-card">
              <div class="client-name">{{clientName}}</div>
              <div class="client-details">
                <div class="detail-row">
                  <span class="icon">📍</span>
                  <span>{{clientAddress}}</span>
                </div>
                {{#if clientEmail}}
                <div class="detail-row">
                  <span class="icon">📧</span>
                  <span>{{clientEmail}}</span>
                </div>
                {{/if}}
                {{#if clientPhone}}
                <div class="detail-row">
                  <span class="icon">📞</span>
                  <span>{{clientPhone}}</span>
                </div>
                {{/if}}
                {{#if clientVatNumber}}
                <div class="detail-row">
                  <span class="icon">🏛️</span>
                  <span>الرقم الضريبي: {{clientVatNumber}}</span>
                </div>
                {{/if}}
              </div>
            </div>
          </div>

          <div class="items-advanced">
            <div class="section-header">
              <div class="section-icon">📋</div>
              <h3>بنود الفاتورة</h3>
            </div>
            
            <div class="table-container">
              <table class="advanced-table">
                <thead>
                  <tr>
                    <th class="col-description">الوصف</th>
                    <th class="col-quantity">الكمية</th>
                    <th class="col-rate">السعر الواحد</th>
                    <th class="col-total">المجموع</th>
                  </tr>
                </thead>
                <tbody>
                  {{#each items}}
                  <tr class="item-row">
                    <td class="item-description">
                      <div class="item-name">{{description}}</div>
                      {{#if details}}<div class="item-details">{{details}}</div>{{/if}}
                    </td>
                    <td class="item-quantity">
                      <div class="quantity-badge">{{quantity}}</div>
                    </td>
                    <td class="item-rate">{{unitPrice}}</td>
                    <td class="item-total">
                      <div class="total-amount">{{total}}</div>
                    </td>
                  </tr>
                  {{/each}}
                </tbody>
              </table>
            </div>
          </div>

          <div class="summary-advanced">
            <div class="summary-container">
              <div class="summary-header">
                <div class="section-icon">💰</div>
                <h3>ملخص الفاتورة</h3>
              </div>
              <div class="summary-body">
                <div class="summary-line">
                  <span class="line-label">المجموع الفرعي</span>
                  <span class="line-value">{{subtotal}}</span>
                </div>
                {{#if discountAmount}}
                <div class="summary-line discount">
                  <span class="line-label">الخصم</span>
                  <span class="line-value">-{{discountAmount}}</span>
                </div>
                {{/if}}
                {{#if vatAmount}}
                <div class="summary-line tax">
                  <span class="line-label">ضريبة القيمة المضافة ({{vatRate}}%)</span>
                  <span class="line-value">{{vatAmount}}</span>
                </div>
                {{/if}}
                <div class="summary-divider"></div>
                <div class="summary-line total">
                  <span class="line-label">المجموع الكلي</span>
                  <span class="line-value">{{totalAmount}}</span>
                </div>
              </div>
            </div>
          </div>

          {{#if paymentInfo}}
          <div class="payment-advanced">
            <div class="section-header">
              <div class="section-icon">💳</div>
              <h3>تفاصيل الدفع</h3>
            </div>
            <div class="payment-container">
              <div class="payment-method">
                <div class="method-header">طريقة الدفع المفضلة</div>
                <div class="method-details">
                  <div class="payment-detail">
                    <span class="detail-icon">🏦</span>
                    <div>
                      <div class="detail-title">البنك</div>
                      <div class="detail-content">{{paymentInfo.bankName}}</div>
                    </div>
                  </div>
                  <div class="payment-detail">
                    <span class="detail-icon">💳</span>
                    <div>
                      <div class="detail-title">رقم الحساب</div>
                      <div class="detail-content">{{paymentInfo.accountNumber}}</div>
                    </div>
                  </div>
                  {{#if paymentInfo.swift}}
                  <div class="payment-detail">
                    <span class="detail-icon">🌐</span>
                    <div>
                      <div class="detail-title">رمز SWIFT</div>
                      <div class="detail-content">{{paymentInfo.swift}}</div>
                    </div>
                  </div>
                  {{/if}}
                </div>
              </div>
            </div>
          </div>
          {{/if}}

          {{#if notes}}
          <div class="notes-advanced">
            <div class="section-header">
              <div class="section-icon">📝</div>
              <h3>ملاحظات إضافية</h3>
            </div>
            <div class="notes-content">
              <p>{{notes}}</p>
            </div>
          </div>
          {{/if}}
        </div>

        <div class="advanced-footer">
          <div class="footer-content">
            <div class="thanks-message">
              <span class="thanks-icon">🙏</span>
              <span>شكراً لثقتكم واختياركم لخدماتنا</span>
            </div>
            <div class="footer-line"></div>
            <div class="footer-info">
              هذه الفاتورة تم إنشاؤها إلكترونياً ولا تحتاج إلى توقيع
            </div>
          </div>
        </div>
      </div>
    `,
    css: `
      .invoice-advanced {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        max-width: 900px;
        margin: 0 auto;
        background: #fff;
        direction: rtl;
        box-shadow: 0 20px 60px rgba(0,0,0,0.1);
        border-radius: 12px;
        overflow: hidden;
      }

      .advanced-header {
        position: relative;
        height: 200px;
        overflow: hidden;
      }

      .header-bg {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #8360c3 100%);
        opacity: 0.9;
      }

      .header-bg::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"/></pattern></defs><rect width="100" height="100" fill="url(%23grid)"/></svg>');
      }

      .header-overlay {
        position: relative;
        z-index: 2;
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: 100%;
        padding: 40px;
        color: white;
      }

      .logo-container {
        width: 80px;
        height: 80px;
        background: rgba(255,255,255,0.1);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 20px;
        backdrop-filter: blur(10px);
      }

      .advanced-logo {
        max-width: 60px;
        max-height: 60px;
        filter: brightness(0) invert(1);
      }

      .company-info h2 {
        font-size: 24px;
        margin: 0 0 8px 0;
        font-weight: 600;
        text-shadow: 0 2px 4px rgba(0,0,0,0.3);
      }

      .company-info p {
        margin: 0;
        opacity: 0.9;
        font-size: 14px;
        line-height: 1.5;
      }

      .invoice-section h1 {
        font-size: 48px;
        margin: 0 0 20px 0;
        font-weight: 700;
        text-shadow: 0 2px 4px rgba(0,0,0,0.3);
      }

      .detail-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
        padding: 8px 15px;
        background: rgba(255,255,255,0.1);
        border-radius: 6px;
        backdrop-filter: blur(10px);
        min-width: 200px;
      }

      .detail-label {
        font-size: 12px;
        opacity: 0.8;
        text-transform: uppercase;
        letter-spacing: 1px;
      }

      .detail-value {
        font-weight: 600;
        font-size: 14px;
      }

      .advanced-body {
        padding: 40px;
      }

      .section-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 25px;
        padding-bottom: 15px;
        border-bottom: 2px solid #f0f0f0;
      }

      .section-icon {
        font-size: 24px;
        width: 40px;
        height: 40px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .section-header h3 {
        color: #2c3e50;
        font-size: 20px;
        margin: 0;
        font-weight: 600;
      }

      .client-card {
        background: linear-gradient(135deg, #f8f9fa, #ffffff);
        border: 1px solid #e9ecef;
        border-radius: 12px;
        padding: 25px;
        margin-bottom: 40px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
      }

      .client-name {
        font-size: 22px;
        font-weight: 700;
        color: #2c3e50;
        margin-bottom: 15px;
      }

      .detail-row {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 10px;
        font-size: 14px;
        color: #666;
      }

      .detail-row .icon {
        font-size: 16px;
        width: 24px;
        text-align: center;
      }

      .table-container {
        background: #fff;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        border: 1px solid #e9ecef;
        margin-bottom: 40px;
      }

      .advanced-table {
        width: 100%;
        border-collapse: collapse;
      }

      .advanced-table th {
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        padding: 20px 15px;
        text-align: right;
        font-weight: 600;
        font-size: 14px;
        text-transform: uppercase;
        letter-spacing: 1px;
      }

      .advanced-table td {
        padding: 20px 15px;
        border-bottom: 1px solid #f0f0f0;
      }

      .item-row:hover {
        background: linear-gradient(135deg, #f8f9ff, #fff5f5);
      }

      .item-name {
        font-weight: 600;
        color: #2c3e50;
        margin-bottom: 4px;
      }

      .item-details {
        font-size: 12px;
        color: #666;
      }

      .quantity-badge {
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        padding: 6px 12px;
        border-radius: 20px;
        font-weight: 600;
        text-align: center;
        font-size: 12px;
      }

      .total-amount {
        font-weight: 700;
        color: #2c3e50;
        font-size: 16px;
      }

      .summary-container {
        background: linear-gradient(135deg, #f8f9fa, #ffffff);
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid #e9ecef;
        margin-bottom: 40px;
        max-width: 400px;
        margin-left: auto;
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
      }

      .summary-body {
        padding: 25px;
      }

      .summary-line {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 0;
        font-size: 16px;
      }

      .summary-line.total {
        font-weight: 700;
        font-size: 20px;
        color: #2c3e50;
        padding-top: 20px;
      }

      .summary-divider {
        height: 2px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        margin: 15px 0;
        border-radius: 1px;
      }

      .payment-container {
        background: linear-gradient(135deg, #f8f9fa, #ffffff);
        border-radius: 12px;
        padding: 25px;
        border: 1px solid #e9ecef;
        margin-bottom: 40px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
      }

      .method-header {
        font-size: 18px;
        font-weight: 600;
        color: #2c3e50;
        margin-bottom: 20px;
      }

      .payment-detail {
        display: flex;
        align-items: center;
        gap: 15px;
        margin-bottom: 15px;
        padding: 15px;
        background: #fff;
        border-radius: 8px;
        border: 1px solid #f0f0f0;
      }

      .detail-icon {
        font-size: 20px;
        width: 40px;
        height: 40px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .detail-title {
        font-size: 12px;
        color: #666;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 4px;
      }

      .detail-content {
        font-weight: 600;
        color: #2c3e50;
      }

      .notes-content {
        background: linear-gradient(135deg, #fff9c4, #fff5a5);
        border-radius: 12px;
        padding: 25px;
        border-right: 4px solid #ffc107;
        margin-bottom: 40px;
      }

      .notes-content p {
        margin: 0;
        line-height: 1.6;
        color: #856404;
      }

      .advanced-footer {
        background: linear-gradient(135deg, #2c3e50, #34495e);
        color: white;
        padding: 30px 40px;
      }

      .thanks-message {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        font-size: 18px;
        font-weight: 600;
        margin-bottom: 20px;
      }

      .thanks-icon {
        font-size: 24px;
      }

      .footer-line {
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
        margin-bottom: 20px;
      }

      .footer-info {
        text-align: center;
        font-size: 12px;
        opacity: 0.7;
      }

      @media print {
        .invoice-advanced {
          box-shadow: none;
          border-radius: 0;
        }
        .advanced-table th, .section-icon, .quantity-badge {
          background: #333 !important;
          -webkit-print-color-adjust: exact;
        }
      }
    `
  },

  // القالب الثامن - المخصص
  custom: {
    id: 8,
    name: 'Custom Template',
    nameAr: 'القالب المخصص',
    description: 'قالب قابل للتخصيص بالكامل حسب احتياجات المستخدم',
    html: `
      <div class="invoice-custom" dir="rtl">
        <div class="custom-container">
          <div class="custom-header" data-editable="header">
            <div class="header-left" data-editable="company-section">
              {{#if companyLogo}}
                <div class="logo-wrapper" data-editable="logo">
                  <img src="{{companyLogo}}" alt="شعار الشركة" class="custom-logo" />
                </div>
              {{/if}}
              <div class="company-details" data-editable="company-info">
                <h2 class="company-name">{{companyName}}</h2>
                <div class="company-address">{{companyAddress}}</div>
                {{#if companyEmail}}<div class="company-contact">{{companyEmail}}</div>{{/if}}
                {{#if companyPhone}}<div class="company-contact">{{companyPhone}}</div>{{/if}}
              </div>
            </div>
            
            <div class="header-right" data-editable="invoice-title">
              <h1 class="invoice-title">فاتورة</h1>
              <div class="invoice-meta">
                <div class="meta-item">
                  <span class="meta-label">رقم الفاتورة:</span>
                  <span class="meta-value">{{invoiceNumber}}</span>
                </div>
                <div class="meta-item">
                  <span class="meta-label">تاريخ الإصدار:</span>
                  <span class="meta-value">{{invoiceDate}}</span>
                </div>
                {{#if dueDate}}
                <div class="meta-item">
                  <span class="meta-label">تاريخ الاستحقاق:</span>
                  <span class="meta-value">{{dueDate}}</span>
                </div>
                {{/if}}
              </div>
            </div>
          </div>

          <div class="custom-parties" data-editable="parties">
            <div class="party-section bill-from" data-editable="from-section">
              <h3 class="party-title">من:</h3>
              <div class="party-content">
                <div class="party-name">{{companyName}}</div>
                <div class="party-address">{{companyAddress}}</div>
                {{#if companyEmail}}<div class="party-contact">{{companyEmail}}</div>{{/if}}
                {{#if companyPhone}}<div class="party-contact">{{companyPhone}}</div>{{/if}}
              </div>
            </div>

            <div class="party-section bill-to" data-editable="to-section">
              <h3 class="party-title">إلى:</h3>
              <div class="party-content">
                <div class="party-name">{{clientName}}</div>
                <div class="party-address">{{clientAddress}}</div>
                {{#if clientEmail}}<div class="party-contact">{{clientEmail}}</div>{{/if}}
                {{#if clientPhone}}<div class="party-contact">{{clientPhone}}</div>{{/if}}
                {{#if clientVatNumber}}<div class="party-contact">الرقم الضريبي: {{clientVatNumber}}</div>{{/if}}
              </div>
            </div>
          </div>

          <div class="custom-items" data-editable="items-section">
            <div class="items-header" data-editable="items-title">
              <h3>تفاصيل الفاتورة</h3>
            </div>
            
            <table class="custom-table" data-editable="items-table">
              <thead>
                <tr>
                  <th class="col-description" data-editable="col-desc">الوصف</th>
                  <th class="col-quantity" data-editable="col-qty">الكمية</th>
                  <th class="col-rate" data-editable="col-rate">السعر الواحد</th>
                  <th class="col-total" data-editable="col-total">المجموع</th>
                </tr>
              </thead>
              <tbody data-editable="items-body">
                {{#each items}}
                <tr class="item-row">
                  <td class="item-description">
                    <div class="description-main">{{description}}</div>
                    {{#if details}}<div class="description-details">{{details}}</div>{{/if}}
                  </td>
                  <td class="item-quantity">{{quantity}}</td>
                  <td class="item-rate">{{unitPrice}}</td>
                  <td class="item-total">{{total}}</td>
                </tr>
                {{/each}}
              </tbody>
            </table>
          </div>

          <div class="custom-totals" data-editable="totals-section">
            <div class="totals-container">
              <div class="totals-content">
                <div class="total-row" data-editable="subtotal">
                  <span class="total-label">المجموع الفرعي:</span>
                  <span class="total-value">{{subtotal}}</span>
                </div>
                {{#if discountAmount}}
                <div class="total-row discount-row" data-editable="discount">
                  <span class="total-label">الخصم:</span>
                  <span class="total-value">-{{discountAmount}}</span>
                </div>
                {{/if}}
                {{#if vatAmount}}
                <div class="total-row tax-row" data-editable="tax">
                  <span class="total-label">ضريبة القيمة المضافة ({{vatRate}}%):</span>
                  <span class="total-value">{{vatAmount}}</span>
                </div>
                {{/if}}
                <div class="total-row final-row" data-editable="final-total">
                  <span class="total-label">المجموع الكلي:</span>
                  <span class="total-value">{{totalAmount}}</span>
                </div>
              </div>
            </div>
          </div>

          {{#if paymentInfo}}
          <div class="custom-payment" data-editable="payment-section">
            <div class="payment-header" data-editable="payment-title">
              <h3>معلومات الدفع</h3>
            </div>
            <div class="payment-content" data-editable="payment-details">
              <div class="payment-item">
                <span class="payment-label">البنك:</span>
                <span class="payment-value">{{paymentInfo.bankName}}</span>
              </div>
              <div class="payment-item">
                <span class="payment-label">رقم الحساب:</span>
                <span class="payment-value">{{paymentInfo.accountNumber}}</span>
              </div>
              {{#if paymentInfo.swift}}
              <div class="payment-item">
                <span class="payment-label">رمز SWIFT:</span>
                <span class="payment-value">{{paymentInfo.swift}}</span>
              </div>
              {{/if}}
            </div>
          </div>
          {{/if}}

          {{#if terms}}
          <div class="custom-terms" data-editable="terms-section">
            <div class="terms-header" data-editable="terms-title">
              <h3>الأحكام والشروط</h3>
            </div>
            <div class="terms-content" data-editable="terms-text">
              <p>{{terms}}</p>
            </div>
          </div>
          {{/if}}

          {{#if notes}}
          <div class="custom-notes" data-editable="notes-section">
            <div class="notes-header" data-editable="notes-title">
              <h3>ملاحظات</h3>
            </div>
            <div class="notes-content" data-editable="notes-text">
              <p>{{notes}}</p>
            </div>
          </div>
          {{/if}}

          <div class="custom-footer" data-editable="footer">
            <div class="footer-content" data-editable="footer-text">
              <p>شكراً لكم على ثقتكم واختياركم لخدماتنا</p>
            </div>
          </div>
        </div>
      </div>
    `,
    css: `
      .invoice-custom {
        font-family: var(--custom-font, 'Arial'), sans-serif;
        max-width: var(--custom-width, 800px);
        margin: 0 auto;
        background: var(--custom-bg, #fff);
        color: var(--custom-text, #333);
        direction: rtl;
        position: relative;
      }

      .custom-container {
        padding: var(--custom-padding, 40px);
      }

      /* عناصر قابلة للتحرير */
      [data-editable]:hover {
        outline: 2px dashed var(--custom-primary, #007bff);
        outline-offset: 2px;
        cursor: pointer;
      }

      [data-editable].editing {
        outline: 2px solid var(--custom-primary, #007bff);
        background: rgba(0, 123, 255, 0.05);
      }

      .custom-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: var(--custom-section-gap, 40px);
        padding-bottom: var(--custom-header-padding, 20px);
        border-bottom: var(--custom-border-width, 2px) solid var(--custom-primary, #007bff);
      }

      .logo-wrapper {
        margin-bottom: 15px;
      }

      .custom-logo {
        max-width: var(--logo-width, 120px);
        max-height: var(--logo-height, 80px);
        object-fit: contain;
        border-radius: var(--logo-radius, 0);
        filter: var(--logo-filter, none);
      }

      .company-name {
        font-size: var(--company-name-size, 24px);
        font-weight: var(--company-name-weight, bold);
        color: var(--custom-primary, #007bff);
        margin: 0 0 10px 0;
      }

      .company-address, .company-contact {
        font-size: var(--company-info-size, 14px);
        color: var(--custom-secondary, #666);
        line-height: 1.4;
        margin-bottom: 3px;
      }

      .invoice-title {
        font-size: var(--title-size, 36px);
        font-weight: var(--title-weight, bold);
        color: var(--custom-primary, #007bff);
        margin: 0 0 20px 0;
        text-align: var(--title-align, right);
      }

      .invoice-meta {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .meta-item {
        display: flex;
        justify-content: space-between;
        min-width: 200px;
        padding: 8px 12px;
        background: var(--meta-bg, #f8f9fa);
        border-radius: var(--meta-radius, 4px);
        border-right: 3px solid var(--custom-primary, #007bff);
      }

      .meta-label {
        font-size: var(--meta-label-size, 12px);
        color: var(--custom-secondary, #666);
        font-weight: 500;
      }

      .meta-value {
        font-size: var(--meta-value-size, 14px);
        font-weight: bold;
        color: var(--custom-text, #333);
      }

      .custom-parties {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--parties-gap, 40px);
        margin-bottom: var(--custom-section-gap, 40px);
      }

      .party-title {
        font-size: var(--party-title-size, 18px);
        font-weight: var(--party-title-weight, bold);
        color: var(--custom-primary, #007bff);
        margin: 0 0 15px 0;
        padding-bottom: 8px;
        border-bottom: 1px solid var(--custom-border, #ddd);
      }

      .party-name {
        font-size: var(--party-name-size, 16px);
        font-weight: bold;
        color: var(--custom-text, #333);
        margin-bottom: 8px;
      }

      .party-address, .party-contact {
        font-size: var(--party-info-size, 14px);
        color: var(--custom-secondary, #666);
        line-height: 1.5;
        margin-bottom: 4px;
      }

      .items-header {
        margin-bottom: 20px;
      }

      .items-header h3 {
        font-size: var(--items-title-size, 20px);
        font-weight: var(--items-title-weight, bold);
        color: var(--custom-primary, #007bff);
        margin: 0;
        text-align: var(--items-title-align, right);
      }

      .custom-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: var(--custom-section-gap, 40px);
        border-radius: var(--table-radius, 8px);
        overflow: hidden;
        box-shadow: var(--table-shadow, 0 2px 8px rgba(0,0,0,0.1));
      }

      .custom-table th {
        background: var(--table-header-bg, linear-gradient(135deg, #007bff, #0056b3));
        color: var(--table-header-color, white);
        padding: var(--table-header-padding, 15px 12px);
        text-align: right;
        font-weight: var(--table-header-weight, bold);
        font-size: var(--table-header-size, 14px);
      }

      .custom-table td {
        padding: var(--table-cell-padding, 12px);
        border-bottom: 1px solid var(--table-border, #f0f0f0);
        font-size: var(--table-cell-size, 14px);
        text-align: right;
      }

      .custom-table tbody tr:nth-child(even) {
        background: var(--table-row-even, #f8f9fa);
      }

      .custom-table tbody tr:hover {
        background: var(--table-row-hover, #e9ecef);
      }

      .description-main {
        font-weight: 500;
        color: var(--custom-text, #333);
      }

      .description-details {
        font-size: 12px;
        color: var(--custom-secondary, #666);
        margin-top: 4px;
      }

      .item-total {
        font-weight: bold;
        color: var(--custom-primary, #007bff);
      }

      .custom-totals {
        display: flex;
        justify-content: flex-end;
        margin-bottom: var(--custom-section-gap, 40px);
      }

      .totals-container {
        min-width: 350px;
        background: var(--totals-bg, #f8f9fa);
        border-radius: var(--totals-radius, 8px);
        border: 1px solid var(--custom-border, #ddd);
        overflow: hidden;
      }

      .totals-content {
        padding: var(--totals-padding, 25px);
      }

      .total-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: var(--total-row-padding, 8px 0);
        font-size: var(--total-row-size, 16px);
      }

      .total-label {
        color: var(--custom-secondary, #666);
      }

      .total-value {
        font-weight: bold;
        color: var(--custom-text, #333);
      }

      .final-row {
        border-top: 2px solid var(--custom-primary, #007bff);
        margin-top: 15px;
        padding-top: 15px;
        font-size: var(--final-total-size, 18px);
        font-weight: bold;
      }

      .final-row .total-label,
      .final-row .total-value {
        color: var(--custom-primary, #007bff);
      }

      .custom-payment, .custom-terms, .custom-notes {
        background: var(--section-bg, #f8f9fa);
        border-radius: var(--section-radius, 8px);
        border: 1px solid var(--custom-border, #ddd);
        border-right: 4px solid var(--custom-primary, #007bff);
        padding: var(--section-padding, 25px);
        margin-bottom: var(--custom-section-gap, 40px);
      }

      .payment-header h3,
      .terms-header h3,
      .notes-header h3 {
        font-size: var(--section-title-size, 18px);
        font-weight: var(--section-title-weight, bold);
        color: var(--custom-primary, #007bff);
        margin: 0 0 15px 0;
      }

      .payment-item {
        display: flex;
        justify-content: space-between;
        padding: 5px 0;
        font-size: var(--payment-item-size, 14px);
      }

      .payment-label {
        color: var(--custom-secondary, #666);
      }

      .payment-value {
        font-weight: 500;
        color: var(--custom-text, #333);
      }

      .terms-content p,
      .notes-content p {
        margin: 0;
        line-height: 1.6;
        color: var(--custom-text, #333);
        font-size: var(--content-text-size, 14px);
      }

      .custom-footer {
        text-align: center;
        margin-top: var(--custom-section-gap, 40px);
        padding-top: 30px;
        border-top: 1px solid var(--custom-border, #ddd);
      }

      .footer-content p {
        margin: 0;
        color: var(--custom-secondary, #666);
        font-style: italic;
        font-size: var(--footer-size, 14px);
      }

      /* متغيرات CSS قابلة للتخصيص */
      :root {
        --custom-primary: #007bff;
        --custom-secondary: #666;
        --custom-text: #333;
        --custom-bg: #fff;
        --custom-border: #ddd;
        --custom-font: 'Arial';
        --custom-width: 800px;
        --custom-padding: 40px;
        --custom-section-gap: 40px;
        --logo-width: 120px;
        --logo-height: 80px;
        --title-size: 36px;
        --table-radius: 8px;
      }

      /* وضع التحرير */
      .invoice-custom.edit-mode [data-editable] {
        position: relative;
      }

      .invoice-custom.edit-mode [data-editable]:hover::before {
        content: attr(data-editable);
        position: absolute;
        top: -25px;
        right: 0;
        background: var(--custom-primary, #007bff);
        color: white;
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 10px;
        z-index: 1000;
        white-space: nowrap;
      }

      @media print {
        .invoice-custom {
          box-shadow: none;
        }
        [data-editable]:hover {
          outline: none;
        }
        .custom-table th {
          background: var(--custom-primary, #333) !important;
          -webkit-print-color-adjust: exact;
        }
      }

      /* استجابة للشاشات الصغيرة */
      @media (max-width: 768px) {
        .custom-header {
          flex-direction: column;
          gap: 20px;
        }
        
        .custom-parties {
          grid-template-columns: 1fr;
          gap: 20px;
        }
        
        .invoice-custom {
          --custom-padding: 20px;
          --custom-section-gap: 25px;
        }
      }
    `
  }
};

// تصدير القوالب
export default invoiceTemplates;