import { useState, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Plus, Trash2, Download, X, Eye, EyeOff, Edit3, Save } from "lucide-react";
import html2pdf from 'html2pdf.js';
import { InvoiceData, LayoutSettings, PaymentMethod } from "@/components/invoice-pdf";
import { InvoicePreview } from "@/components/invoice-preview";
import { InvoicePDFHTML } from "@/components/invoice-pdf-html";
import { EditableInvoicePreview, type EditableElement } from "@/components/editable-invoice-preview";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { AddCustomerDialog } from "@/components/add-customer-dialog";
import type { Contact } from "@shared/schema";

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
}

interface InvoiceTemplate {
  id: string;
  name: string;
  description: string;
  style: "classic" | "modern" | "executive" | "basic" | "minimalist" | "creative";
}

const invoiceTemplates: InvoiceTemplate[] = [
  {
    id: "basic",
    name: "Basic Template",
    description: "Simple and clear design: logo on left, info on right, traditional product table",
    style: "basic"
  },
  {
    id: "classic",
    name: "Classic Professional",
    description: "Logo and company on same line, sender details below, traditional product table",
    style: "classic"
  },
  {
    id: "modern",
    name: "Modern Balanced",
    description: "Centered logo, horizontal date layout, separator line between totals and payment",
    style: "modern"
  },
  {
    id: "executive",
    name: "Executive Elegant",
    description: "Invoice info in colored box, separator lines for products, payment info in separate box",
    style: "executive"
  },
  {
    id: "minimalist",
    name: "Minimalist Clean",
    description: "Ultra-clean design with generous white space, thin lines, dots for totals, maximum simplicity",
    style: "minimalist"
  },
  {
    id: "creative",
    name: "Creative Colorful",
    description: "Modern colorful design with gradient header, colored accents, rounded elements, vibrant look",
    style: "creative"
  }
];

export default function CreateInvoice() {
  const { toast } = useToast();
  const [invoiceNumber, setInvoiceNumber] = useState("2025100189");
  const [issueDate, setIssueDate] = useState("2025-10-02");
  const [dueDate, setDueDate] = useState("2025-11-01");
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editableElements, setEditableElements] = useState<EditableElement[]>([]);
  const [saveTemplateDialogOpen, setSaveTemplateDialogOpen] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [templateDescription, setTemplateDescription] = useState("");
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const pdfRef = useRef<HTMLDivElement>(null);

  const { data: contacts, isLoading: isLoadingContacts } = useQuery<Contact[]>({
    queryKey: ['/api/contacts'],
  });
  
  const [selectedTemplate, setSelectedTemplate] = useState<string>("classic");
  const [logo, setLogo] = useState<string | null>(null);
  const [logoSize, setLogoSize] = useState<number>(50);
  const [logoPosition, setLogoPosition] = useState<"left" | "center" | "right">("left");
  const [companyInfoPosition, setCompanyInfoPosition] = useState<"left" | "center" | "right" | "beside-logo-right" | "beside-logo-left" | "beside-logo-exact">("left");
  const [customerInfoPosition, setCustomerInfoPosition] = useState<"left" | "center" | "right">("left");
  const [invoiceInfoPosition, setInvoiceInfoPosition] = useState<"left" | "center" | "right">("right");
  const [iban, setIban] = useState<string>("NL36 BUNQ 2154 3475 92");
  const [bic, setBic] = useState<string>("BUNQNL2A");
  
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    { id: "1", type: "IBAN", value: "NL36 BUNQ 2154 3475 92" },
    { id: "2", type: "BIC", value: "BUNQNL2A" }
  ]);
  
  const [items, setItems] = useState<InvoiceItem[]>([
    { 
      id: "1", 
      description: "Werkzaamheden stop week 35", 
      quantity: 4602, 
      unitPrice: 1.10, 
      taxRate: 21 
    }
  ]);

  const selectedContact = contacts?.find(c => c.id === selectedClient);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    setLogo(null);
  };

  const applyTemplate = (templateId: string) => {
    const template = invoiceTemplates.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(templateId);
      toast({
        title: "تم تطبيق القالب",
        description: template.name,
      });
    }
  };

  const convertInvoiceToEditableElements = (): EditableElement[] => {
    const elements: EditableElement[] = [
      {
        id: "seller-name",
        type: "heading",
        content: invoiceData.seller.name,
        x: 50,
        y: 50,
        width: 300,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 20,
        fontFamily: "Arial",
        textAlign: "left",
      },
      {
        id: "seller-address",
        type: "text",
        content: invoiceData.seller.address,
        x: 50,
        y: 90,
        width: 300,
        fontWeight: "normal",
        fontStyle: "normal",
        fontSize: 12,
        fontFamily: "Arial",
        textAlign: "left",
      },
      {
        id: "seller-vat",
        type: "text",
        content: `VAT: ${invoiceData.seller.vatNumber}`,
        x: 50,
        y: 110,
        width: 300,
        fontWeight: "normal",
        fontStyle: "normal",
        fontSize: 11,
        fontFamily: "Arial",
        textAlign: "left",
      },
      {
        id: "seller-kvk",
        type: "text",
        content: `KVK: ${invoiceData.seller.kvk}`,
        x: 50,
        y: 130,
        width: 300,
        fontWeight: "normal",
        fontStyle: "normal",
        fontSize: 11,
        fontFamily: "Arial",
        textAlign: "left",
      },
      {
        id: "invoice-title",
        type: "heading",
        content: "INVOICE",
        x: 500,
        y: 50,
        width: 150,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 24,
        fontFamily: "Arial",
        textAlign: "right",
      },
      {
        id: "invoice-number",
        type: "text",
        content: `Invoice Number: ${invoiceData.invoiceNumber}`,
        x: 500,
        y: 100,
        width: 200,
        fontWeight: "normal",
        fontStyle: "normal",
        fontSize: 12,
        fontFamily: "Arial",
        textAlign: "right",
      },
      {
        id: "issue-date",
        type: "text",
        content: `Issue Date: ${invoiceData.issueDate}`,
        x: 500,
        y: 125,
        width: 200,
        fontWeight: "normal",
        fontStyle: "normal",
        fontSize: 12,
        fontFamily: "Arial",
        textAlign: "right",
      },
      {
        id: "due-date",
        type: "text",
        content: `Due Date: ${invoiceData.dueDate}`,
        x: 500,
        y: 150,
        width: 200,
        fontWeight: "normal",
        fontStyle: "normal",
        fontSize: 12,
        fontFamily: "Arial",
        textAlign: "right",
      },
      {
        id: "buyer-label",
        type: "text",
        content: "Bill To:",
        x: 50,
        y: 200,
        width: 100,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 14,
        fontFamily: "Arial",
        textAlign: "left",
      },
      {
        id: "buyer-name",
        type: "text",
        content: invoiceData.buyer.name,
        x: 50,
        y: 230,
        width: 300,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 12,
        fontFamily: "Arial",
        textAlign: "left",
      },
      {
        id: "buyer-address",
        type: "text",
        content: invoiceData.buyer.address,
        x: 50,
        y: 255,
        width: 300,
        fontWeight: "normal",
        fontStyle: "normal",
        fontSize: 12,
        fontFamily: "Arial",
        textAlign: "left",
      },
      {
        id: "buyer-vat",
        type: "text",
        content: `VAT: ${invoiceData.buyer.vatNumber}`,
        x: 50,
        y: 275,
        width: 300,
        fontWeight: "normal",
        fontStyle: "normal",
        fontSize: 11,
        fontFamily: "Arial",
        textAlign: "left",
      },
      {
        id: "items-header",
        type: "heading",
        content: "Items",
        x: 50,
        y: 320,
        width: 650,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 14,
        fontFamily: "Arial",
        textAlign: "left",
      },
      {
        id: "items-table-header-desc",
        type: "text",
        content: "Description",
        x: 50,
        y: 350,
        width: 300,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 11,
        fontFamily: "Arial",
        textAlign: "left",
      },
      {
        id: "items-table-header-qty",
        type: "text",
        content: "Qty",
        x: 370,
        y: 350,
        width: 80,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 11,
        fontFamily: "Arial",
        textAlign: "center",
      },
      {
        id: "items-table-header-price",
        type: "text",
        content: "Unit Price",
        x: 470,
        y: 350,
        width: 100,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 11,
        fontFamily: "Arial",
        textAlign: "right",
      },
      {
        id: "items-table-header-tax",
        type: "text",
        content: "Tax %",
        x: 590,
        y: 350,
        width: 60,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 11,
        fontFamily: "Arial",
        textAlign: "right",
      },
      {
        id: "items-table-header-total",
        type: "text",
        content: "Total",
        x: 670,
        y: 350,
        width: 100,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 11,
        fontFamily: "Arial",
        textAlign: "right",
      },
    ];

    let itemY = 380;
    invoiceData.items.forEach((item, index) => {
      const itemSubtotal = item.quantity * item.unitPrice;
      const itemTax = itemSubtotal * (item.taxRate / 100);
      const itemTotal = itemSubtotal + itemTax;

      elements.push(
        {
          id: `item-${index}-desc`,
          type: "text",
          content: item.description,
          x: 50,
          y: itemY,
          width: 300,
          fontWeight: "normal",
          fontStyle: "normal",
          fontSize: 11,
          fontFamily: "Arial",
          textAlign: "left",
        },
        {
          id: `item-${index}-qty`,
          type: "text",
          content: item.quantity.toString(),
          x: 370,
          y: itemY,
          width: 80,
          fontWeight: "normal",
          fontStyle: "normal",
          fontSize: 11,
          fontFamily: "Arial",
          textAlign: "center",
        },
        {
          id: `item-${index}-price`,
          type: "text",
          content: `€${item.unitPrice.toFixed(2)}`,
          x: 470,
          y: itemY,
          width: 100,
          fontWeight: "normal",
          fontStyle: "normal",
          fontSize: 11,
          fontFamily: "Arial",
          textAlign: "right",
        },
        {
          id: `item-${index}-tax`,
          type: "text",
          content: `${item.taxRate}%`,
          x: 590,
          y: itemY,
          width: 60,
          fontWeight: "normal",
          fontStyle: "normal",
          fontSize: 11,
          fontFamily: "Arial",
          textAlign: "right",
        },
        {
          id: `item-${index}-total`,
          type: "text",
          content: `€${itemTotal.toFixed(2)}`,
          x: 670,
          y: itemY,
          width: 100,
          fontWeight: "normal",
          fontStyle: "normal",
          fontSize: 11,
          fontFamily: "Arial",
          textAlign: "right",
        }
      );
      itemY += 30;
    });

    const totalsY = itemY + 30;
    
    elements.push(
      {
        id: "subtotal-label",
        type: "text",
        content: "Subtotal:",
        x: 570,
        y: totalsY,
        width: 100,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 12,
        fontFamily: "Arial",
        textAlign: "right",
      },
      {
        id: "subtotal-value",
        type: "text",
        content: `€${subtotal.toFixed(2)}`,
        x: 670,
        y: totalsY,
        width: 100,
        fontWeight: "normal",
        fontStyle: "normal",
        fontSize: 12,
        fontFamily: "Arial",
        textAlign: "right",
      },
      {
        id: "tax-label",
        type: "text",
        content: "Tax:",
        x: 570,
        y: totalsY + 25,
        width: 100,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 12,
        fontFamily: "Arial",
        textAlign: "right",
      },
      {
        id: "tax-value",
        type: "text",
        content: `€${tax.toFixed(2)}`,
        x: 670,
        y: totalsY + 25,
        width: 100,
        fontWeight: "normal",
        fontStyle: "normal",
        fontSize: 12,
        fontFamily: "Arial",
        textAlign: "right",
      },
      {
        id: "total-label",
        type: "heading",
        content: "Total:",
        x: 570,
        y: totalsY + 55,
        width: 100,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 14,
        fontFamily: "Arial",
        textAlign: "right",
      },
      {
        id: "total-value",
        type: "heading",
        content: `€${total.toFixed(2)}`,
        x: 670,
        y: totalsY + 55,
        width: 100,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 14,
        fontFamily: "Arial",
        textAlign: "right",
      }
    );

    const paymentY = totalsY + 100;
    elements.push(
      {
        id: "payment-header",
        type: "heading",
        content: "Payment Information",
        x: 50,
        y: paymentY,
        width: 300,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 14,
        fontFamily: "Arial",
        textAlign: "left",
      },
      {
        id: "payment-iban-label",
        type: "text",
        content: "IBAN:",
        x: 50,
        y: paymentY + 30,
        width: 80,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 11,
        fontFamily: "Arial",
        textAlign: "left",
      },
      {
        id: "payment-iban-value",
        type: "text",
        content: invoiceData.seller.iban || "N/A",
        x: 140,
        y: paymentY + 30,
        width: 300,
        fontWeight: "normal",
        fontStyle: "normal",
        fontSize: 11,
        fontFamily: "Arial",
        textAlign: "left",
      },
      {
        id: "payment-bic-label",
        type: "text",
        content: "BIC:",
        x: 50,
        y: paymentY + 50,
        width: 80,
        fontWeight: "bold",
        fontStyle: "normal",
        fontSize: 11,
        fontFamily: "Arial",
        textAlign: "left",
      },
      {
        id: "payment-bic-value",
        type: "text",
        content: invoiceData.seller.bic || "N/A",
        x: 140,
        y: paymentY + 50,
        width: 300,
        fontWeight: "normal",
        fontStyle: "normal",
        fontSize: 11,
        fontFamily: "Arial",
        textAlign: "left",
      }
    );

    return elements;
  };

  const enableEditMode = () => {
    const elements = convertInvoiceToEditableElements();
    setEditableElements(elements);
    setEditMode(true);
  };

  const saveCustomTemplate = async () => {
    try {
      await apiRequest("POST", "/api/custom-templates", {
        name: templateName,
        description: templateDescription,
        baseTemplate: selectedTemplate,
        customElements: editableElements,
      });

      queryClient.invalidateQueries({ queryKey: ["/api/custom-templates"] });

      toast({
        title: "تم حفظ القالب",
        description: `تم حفظ القالب "${templateName}" بنجاح`,
      });

      setSaveTemplateDialogOpen(false);
      setTemplateName("");
      setTemplateDescription("");
    } catch (error) {
      toast({
        title: "خطأ في حفظ القالب",
        description: "حدث خطأ أثناء حفظ القالب",
        variant: "destructive",
      });
    }
  };

  const addPaymentMethod = () => {
    setPaymentMethods([...paymentMethods, { 
      id: Date.now().toString(), 
      type: "IBAN", 
      value: "" 
    }]);
  };

  const removePaymentMethod = (id: string) => {
    setPaymentMethods(paymentMethods.filter(method => method.id !== id));
  };

  const updatePaymentMethod = (id: string, field: keyof PaymentMethod, value: any) => {
    setPaymentMethods(paymentMethods.map(method => 
      method.id === id ? { ...method, [field]: value } : method
    ));
  };

  const addItem = () => {
    setItems([...items, { 
      id: Date.now().toString(), 
      description: "", 
      quantity: 1, 
      unitPrice: 0, 
      taxRate: 21 
    }]);
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const calculateItemTotal = (item: InvoiceItem) => {
    const subtotal = item.quantity * item.unitPrice;
    const tax = subtotal * (item.taxRate / 100);
    return subtotal + tax;
  };

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const tax = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice * item.taxRate / 100), 0);
    const total = subtotal + tax;
    return { subtotal, tax, total };
  };

  const invoiceData: InvoiceData = useMemo(() => {
    const layoutSettings: LayoutSettings = {
      logoPosition,
      companyInfoPosition,
      customerInfoPosition,
      invoiceInfoPosition,
      logo: logo || undefined,
      logoSize,
      templateStyle: selectedTemplate as "classic" | "modern" | "executive" | "basic"
    };

    return {
      invoiceNumber,
      issueDate,
      dueDate,
      seller: {
        name: "Velox Nox B.V.",
        address: "Business Street 123, Amsterdam, Netherlands",
        vatNumber: "NL123456789B01",
        kvk: "12345678",
        iban: iban,
        bic: bic,
        paymentMethods: paymentMethods
      },
      buyer: selectedContact ? {
        name: selectedContact.name,
        address: selectedContact.address,
        vatNumber: selectedContact.btwNumber || selectedContact.vatNumber || ""
      } : {
        name: "",
        address: "",
        vatNumber: ""
      },
      items: items.map(item => ({
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxRate: item.taxRate
      })),
      layoutSettings
    };
  }, [invoiceNumber, issueDate, dueDate, selectedContact, items, logo, logoSize, logoPosition, companyInfoPosition, customerInfoPosition, invoiceInfoPosition, selectedTemplate, iban, bic, paymentMethods]);

  const generatePDF = async () => {
    try {
      setIsGenerating(true);

      const { subtotal, tax, total } = calculateTotals();

      if (!pdfRef.current) {
        throw new Error('PDF reference not found');
      }

      const pdfPath = `invoice_${invoiceNumber}_${issueDate}.pdf`;

      const opt = {
        margin: 0,
        filename: pdfPath,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: { 
          scale: 2,
          useCORS: true,
          letterRendering: true
        },
        jsPDF: { 
          unit: 'mm', 
          format: 'a4', 
          orientation: 'portrait' as const
        }
      };

      await html2pdf().set(opt).from(pdfRef.current).save();

      await apiRequest("POST", "/api/invoices", {
        invoiceNumber,
        issueDate,
        dueDate,
        subtotal: subtotal.toString(),
        tax: tax.toString(),
        total: total.toString(),
        pdfPath,
        sellerInfo: invoiceData.seller,
        buyerInfo: invoiceData.buyer,
        items: items.map(item => ({
          description: item.description,
          quantity: item.quantity.toString(),
          unitPrice: item.unitPrice.toString(),
          taxRate: item.taxRate.toString(),
        }))
      });

      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });

      toast({
        title: "تم توليد الفاتورة بنجاح",
        description: `تم تحميل وحفظ الفاتورة رقم ${invoiceNumber}`,
      });

    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: "خطأ في توليد الفاتورة",
        description: "حدث خطأ أثناء توليد ملف PDF",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const { subtotal, tax, total } = calculateTotals();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-create-invoice-title">إنشاء فاتورة جديدة</h1>
          <p className="text-muted-foreground mt-1">املأ البيانات لإنشاء فاتورة احترافية</p>
        </div>
        <Button
          variant="outline"
          onClick={() => setShowPreview(!showPreview)}
          data-testid="button-toggle-preview"
        >
          {showPreview ? <EyeOff className="h-4 w-4 ml-2" /> : <Eye className="h-4 w-4 ml-2" />}
          {showPreview ? "إخفاء المعاينة" : "عرض المعاينة"}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>اختيار القالب</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="template-select">اختر قالب الفاتورة</Label>
                <Select value={selectedTemplate} onValueChange={applyTemplate}>
                  <SelectTrigger id="template-select" data-testid="select-template">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {invoiceTemplates.map((template) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="p-4 bg-muted rounded-md">
                <p className="text-sm text-muted-foreground">
                  {invoiceTemplates.find(t => t.id === selectedTemplate)?.description}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>إعدادات التخطيط والشعار</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>الشعار</Label>
                    <div className="flex items-center gap-4">
                      {logo ? (
                        <div className="relative">
                          <img src={logo} alt="Logo" className="h-20 w-20 object-contain border rounded" />
                          <Button
                            size="icon"
                            variant="destructive"
                            className="absolute -top-2 -right-2 h-6 w-6"
                            onClick={removeLogo}
                            data-testid="button-remove-logo"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2">
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="max-w-xs"
                            data-testid="input-logo-upload"
                          />
                          <p className="text-xs text-muted-foreground">ارفع شعار الشركة (PNG, JPG, SVG)</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {logo && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="logo-size">حجم الشعار</Label>
                        <span className="text-sm text-muted-foreground">{logoSize}</span>
                      </div>
                      <Slider
                        id="logo-size"
                        min={20}
                        max={150}
                        step={5}
                        value={[logoSize]}
                        onValueChange={(value) => setLogoSize(value[0])}
                        data-testid="slider-logo-size"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="logo-position">موقع الشعار</Label>
                    <Select value={logoPosition} onValueChange={(value: any) => setLogoPosition(value)}>
                      <SelectTrigger id="logo-position" data-testid="select-logo-position">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="left">يسار</SelectItem>
                        <SelectItem value="center">منتصف</SelectItem>
                        <SelectItem value="right">يمين</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="company-position">موقع معلومات الشركة</Label>
                    <Select value={companyInfoPosition} onValueChange={(value: any) => setCompanyInfoPosition(value)}>
                      <SelectTrigger id="company-position" data-testid="select-company-position">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="left">يسار</SelectItem>
                        <SelectItem value="center">منتصف</SelectItem>
                        <SelectItem value="right">يمين</SelectItem>
                        <SelectItem value="beside-logo-left">بجانب الشعار - يسار</SelectItem>
                        <SelectItem value="beside-logo-exact">بجانب الشعار - نفس المحاذاة</SelectItem>
                        <SelectItem value="beside-logo-right">بجانب الشعار - يمين</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="customer-position">موقع بيانات العميل</Label>
                    <Select value={customerInfoPosition} onValueChange={(value: any) => setCustomerInfoPosition(value)}>
                      <SelectTrigger id="customer-position" data-testid="select-customer-position">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="left">يسار</SelectItem>
                        <SelectItem value="center">منتصف</SelectItem>
                        <SelectItem value="right">يمين</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="invoice-position">موقع معلومات الفاتورة</Label>
                    <Select value={invoiceInfoPosition} onValueChange={(value: any) => setInvoiceInfoPosition(value)}>
                      <SelectTrigger id="invoice-position" data-testid="select-invoice-position">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="left">يسار</SelectItem>
                        <SelectItem value="center">منتصف</SelectItem>
                        <SelectItem value="right">يمين</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>معلومات الفاتورة</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="invoice-number">رقم الفاتورة</Label>
                <Input 
                  id="invoice-number" 
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  data-testid="input-invoice-number" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="issue-date">تاريخ الإصدار</Label>
                  <Input 
                    type="date" 
                    id="issue-date" 
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    data-testid="input-issue-date" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="due-date">تاريخ الاستحقاق</Label>
                  <Input 
                    type="date" 
                    id="due-date" 
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    data-testid="input-due-date" 
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle>طرق الدفع</CardTitle>
              <Button onClick={addPaymentMethod} size="sm" data-testid="button-add-payment-method">
                <Plus className="h-4 w-4 ml-2" />
                إضافة طريقة دفع
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentMethods.map((method, index) => (
                  <div key={method.id} className="grid grid-cols-12 gap-2 items-end" data-testid={`payment-method-row-${index}`}>
                    <div className="col-span-3 space-y-2">
                      <Label>النوع</Label>
                      <Select 
                        value={method.type} 
                        onValueChange={(value) => updatePaymentMethod(method.id, 'type', value)}
                      >
                        <SelectTrigger data-testid={`select-payment-type-${index}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="IBAN">IBAN</SelectItem>
                          <SelectItem value="SWIFT">SWIFT</SelectItem>
                          <SelectItem value="BIC">BIC</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-8 space-y-2">
                      <Label>القيمة</Label>
                      <Input 
                        value={method.value}
                        onChange={(e) => updatePaymentMethod(method.id, 'value', e.target.value)}
                        placeholder={
                          method.type === "IBAN" ? "NL00 BANK 0000 0000 00" : 
                          method.type === "SWIFT" ? "SWIFTCODE123" : 
                          "BICCODE123"
                        }
                        data-testid={`input-payment-value-${index}`}
                      />
                    </div>
                    <div className="col-span-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => removePaymentMethod(method.id)}
                        disabled={paymentMethods.length === 1}
                        data-testid={`button-remove-payment-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-4">
                يمكنك إضافة عدة طرق دفع مختلفة (IBAN، SWIFT، BIC). يمكنك إضافة أكثر من IBAN في نفس الفاتورة.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>بيانات العميل</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="client">اختر العميل</Label>
                <Select value={selectedClient} onValueChange={setSelectedClient}>
                  <SelectTrigger id="client" data-testid="select-client">
                    <SelectValue placeholder={isLoadingContacts ? "جاري التحميل..." : "اختر عميل"} />
                  </SelectTrigger>
                  <SelectContent>
                    <div className="p-2 border-b">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => setShowAddCustomer(true)}
                        data-testid="button-add-customer"
                      >
                        <Plus className="h-4 w-4 ml-2" />
                        إضافة عميل جديد
                      </Button>
                    </div>
                    {contacts?.map((contact) => (
                      <SelectItem key={contact.id} value={contact.id}>
                        {contact.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {selectedContact && (
                <div className="p-4 bg-muted rounded-md space-y-1">
                  <p className="font-semibold" data-testid="text-selected-customer-name">{selectedContact.name}</p>
                  <p className="text-sm text-muted-foreground" data-testid="text-selected-customer-address">{selectedContact.address}</p>
                  {selectedContact.btwNumber && (
                    <p className="text-sm text-muted-foreground" data-testid="text-selected-customer-btw">BTW: {selectedContact.btwNumber}</p>
                  )}
                  {selectedContact.kvkNumber && (
                    <p className="text-sm text-muted-foreground" data-testid="text-selected-customer-kvk">KVK: {selectedContact.kvkNumber}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle>بنود الفاتورة</CardTitle>
              <Button onClick={addItem} size="sm" data-testid="button-add-item">
                <Plus className="h-4 w-4 ml-2" />
                إضافة بند
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map((item, index) => (
                  <div key={item.id} className="grid grid-cols-12 gap-2 items-end" data-testid={`item-row-${index}`}>
                    <div className="col-span-5 space-y-2">
                      <Label>الوصف</Label>
                      <Input 
                        value={item.description}
                        onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                        placeholder="وصف الخدمة/المنتج"
                        data-testid={`input-description-${index}`}
                      />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label>الكمية</Label>
                      <Input 
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                        data-testid={`input-quantity-${index}`}
                      />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label>السعر</Label>
                      <Input 
                        type="number"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                        data-testid={`input-price-${index}`}
                      />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label>الضريبة %</Label>
                      <Input 
                        type="number"
                        value={item.taxRate}
                        onChange={(e) => updateItem(item.id, 'taxRate', parseFloat(e.target.value) || 0)}
                        data-testid={`input-tax-${index}`}
                      />
                    </div>
                    <div className="col-span-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => removeItem(item.id)}
                        disabled={items.length === 1}
                        data-testid={`button-remove-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 border-t pt-6">
                <div className="flex justify-end">
                  <div className="w-80 space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">المجموع قبل الضريبة:</span>
                      <span className="font-mono font-semibold" data-testid="text-subtotal">€{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">الضريبة (21%):</span>
                      <span className="font-mono font-semibold" data-testid="text-tax">€{tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-lg pt-3 border-t">
                      <span className="font-bold">الإجمالي:</span>
                      <span className="font-mono font-bold" data-testid="text-total">€{total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4 justify-end">
            <Button variant="outline" data-testid="button-save-draft">حفظ كمسودة</Button>
            <Button 
              onClick={generatePDF} 
              disabled={isGenerating}
              data-testid="button-generate-pdf"
            >
              <Download className="h-4 w-4 ml-2" />
              {isGenerating ? "جاري التوليد..." : "توليد وتحميل PDF"}
            </Button>
          </div>
        </div>

        {showPreview && (
          <div className="lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]">
            <Card className="h-full">
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle>معاينة الفاتورة</CardTitle>
                <div className="flex gap-2">
                  <Dialog open={editMode} onOpenChange={(open) => {
                    if (open) {
                      enableEditMode();
                    } else {
                      setEditMode(false);
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        data-testid="button-toggle-edit-mode"
                      >
                        <Edit3 className="h-4 w-4 ml-2" />
                        وضع التحرير
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-[95vw] h-[95vh] flex flex-col">
                      <DialogHeader>
                        <DialogTitle>وضع تحرير الفاتورة</DialogTitle>
                      </DialogHeader>
                      <div className="flex-1 overflow-hidden">
                        <EditableInvoicePreview
                          elements={editableElements}
                          onElementsChange={setEditableElements}
                          onSave={() => {
                            toast({
                              title: "تم حفظ التعديلات",
                              description: "تم حفظ تعديلاتك على المعاينة",
                            });
                            setEditMode(false);
                          }}
                        />
                      </div>
                      <DialogFooter className="gap-2 flex-wrap">
                        <Dialog open={saveTemplateDialogOpen} onOpenChange={setSaveTemplateDialogOpen}>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="default" data-testid="button-open-save-template">
                              <Save className="h-4 w-4 ml-2" />
                              حفظ كقالب مخصص
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>حفظ القالب المخصص</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <Label htmlFor="template-name">اسم القالب</Label>
                                <Input
                                  id="template-name"
                                  value={templateName}
                                  onChange={(e) => setTemplateName(e.target.value)}
                                  placeholder="مثال: قالبي المخصص"
                                  data-testid="input-template-name"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="template-description">الوصف (اختياري)</Label>
                                <Input
                                  id="template-description"
                                  value={templateDescription}
                                  onChange={(e) => setTemplateDescription(e.target.value)}
                                  placeholder="وصف القالب"
                                  data-testid="input-template-description"
                                />
                              </div>
                            </div>
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setSaveTemplateDialogOpen(false)} data-testid="button-cancel-save">
                                إلغاء
                              </Button>
                              <Button onClick={saveCustomTemplate} disabled={!templateName} data-testid="button-confirm-save">
                                حفظ القالب
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                        <Button size="sm" variant="outline" onClick={() => setEditMode(false)} data-testid="button-close-edit-mode">
                          إغلاق
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="p-4 h-[calc(100%-5rem)] overflow-auto">
                <div className="w-full" style={{ transform: 'scale(0.85)', transformOrigin: 'top center' }}>
                  <InvoicePreview data={invoiceData} />
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
        <div ref={pdfRef}>
          <InvoicePDFHTML data={invoiceData} />
        </div>
      </div>

      <AddCustomerDialog
        open={showAddCustomer}
        onOpenChange={setShowAddCustomer}
        onCustomerAdded={(customer) => {
          setSelectedClient(customer.id);
          queryClient.invalidateQueries({ queryKey: ['/api/contacts'] });
          setShowAddCustomer(false);
        }}
      />
    </div>
  );
}
