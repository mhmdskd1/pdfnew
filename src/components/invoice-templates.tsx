import React from 'react';

export interface InvoiceTemplateData {
  invoiceNumber: string;
  date: string;
  dueDate: string;
  company: {
    name: string;
    address: string;
    email: string;
    phone?: string;
    kvk?: string;
    btw?: string;
    logo?: string;
  };
  client: {
    name: string;
    address: string;
    email?: string;
    phone?: string;
    kvk?: string;
    btw?: string;
  };
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    vatRate: number;
    total: number;
  }>;
  totals: {
    subtotal: number;
    vatAmount: number;
    total: number;
  };
  paymentInfo: {
    iban: string;
    bic?: string;
    bank?: string;
  };
  vatRate: number;
  notes?: string;
}

interface DutchInvoiceTemplateProps {
  data: InvoiceTemplateData;
  templateId: number;
  logoSize?: number;
  logoPosition?: 'left' | 'center' | 'right';
}

export const DutchInvoiceTemplate: React.FC<DutchInvoiceTemplateProps> = ({
  data,
  templateId,
  logoSize = 100,
  logoPosition = 'left'
}) => {
  const getTemplateStyles = (templateId: number) => {
    const baseStyles = {
      fontFamily: "'Arial', sans-serif",
      fontSize: '12px',
      lineHeight: '1.4',
      color: '#333',
      maxWidth: '210mm',
      margin: '0 auto',
      padding: '20mm',
      backgroundColor: 'white',
      minHeight: '297mm',
    };

    const templates = {
      1: { // Klassiek Blauw
        primaryColor: '#2563eb',
        secondaryColor: '#f1f5f9',
        headerBg: '#2563eb',
        headerText: '#ffffff',
      },
      2: { // Modern Groen
        primaryColor: '#059669',
        secondaryColor: '#f0fdf4',
        headerBg: '#059669',
        headerText: '#ffffff',
      },
      3: { // Elegant Paars
        primaryColor: '#7c3aed',
        secondaryColor: '#faf5ff',
        headerBg: '#7c3aed',
        headerText: '#ffffff',
      },
      4: { // Professioneel Grijs
        primaryColor: '#374151',
        secondaryColor: '#f9fafb',
        headerBg: '#374151',
        headerText: '#ffffff',
      },
      5: { // Warm Oranje
        primaryColor: '#ea580c',
        secondaryColor: '#fff7ed',
        headerBg: '#ea580c',
        headerText: '#ffffff',
      },
      6: { // Zakelijk Donkerblauw
        primaryColor: '#1e40af',
        secondaryColor: '#eff6ff',
        headerBg: '#1e40af',
        headerText: '#ffffff',
      },
      7: { // Minimalistisch Zwart
        primaryColor: '#111827',
        secondaryColor: '#f9fafb',
        headerBg: '#111827',
        headerText: '#ffffff',
      },
      8: { // Creatief Teal
        primaryColor: '#0f766e',
        secondaryColor: '#f0fdfa',
        headerBg: '#0f766e',
        headerText: '#ffffff',
      },
    };

    return { ...baseStyles, ...templates[templateId as keyof typeof templates] };
  };

  const styles = getTemplateStyles(templateId);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('nl-NL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getVatText = (vatRate: number) => {
    if (vatRate === -1) return 'Verlicht tarief';
    if (vatRate === 0) return 'Vrijgesteld';
    return `${vatRate}% BTW`;
  };

  return (
    <div style={styles}>
      {/* Header */}
      <div style={{
        backgroundColor: styles.headerBg,
        color: styles.headerText,
        padding: '20px',
        marginBottom: '30px',
        borderRadius: '8px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {data.company.logo && (
            <img
              src={data.company.logo}
              alt="Company Logo"
              style={{
                height: `${logoSize}px`,
                maxWidth: '150px',
                objectFit: 'contain',
              }}
            />
          )}
          <div>
            <h1 style={{ margin: '0', fontSize: '24px', fontWeight: 'bold' }}>
              {data.company.name}
            </h1>
            <p style={{ margin: '5px 0 0 0', opacity: 0.9 }}>
              {data.company.address}
            </p>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <h2 style={{ margin: '0', fontSize: '28px', fontWeight: 'bold' }}>
            FACTUUR
          </h2>
          <p style={{ margin: '5px 0 0 0', fontSize: '14px' }}>
            {data.invoiceNumber}
          </p>
        </div>
      </div>

      {/* Company and Client Info */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '40px',
        marginBottom: '30px',
      }}>
        {/* Company Details */}
        <div>
          <h3 style={{
            color: styles.primaryColor,
            fontSize: '14px',
            fontWeight: 'bold',
            marginBottom: '10px',
            borderBottom: `2px solid ${styles.primaryColor}`,
            paddingBottom: '5px',
          }}>
            BEDRIJFSGEGEVENS
          </h3>
          <div style={{ lineHeight: '1.6' }}>
            <p><strong>E-mail:</strong> {data.company.email}</p>
            {data.company.phone && <p><strong>Telefoon:</strong> {data.company.phone}</p>}
            {data.company.kvk && <p><strong>KvK nummer:</strong> {data.company.kvk}</p>}
            {data.company.btw && <p><strong>BTW nummer:</strong> {data.company.btw}</p>}
          </div>
        </div>

        {/* Client Details */}
        <div>
          <h3 style={{
            color: styles.primaryColor,
            fontSize: '14px',
            fontWeight: 'bold',
            marginBottom: '10px',
            borderBottom: `2px solid ${styles.primaryColor}`,
            paddingBottom: '5px',
          }}>
            FACTUURADRES
          </h3>
          <div style={{ lineHeight: '1.6' }}>
            <p><strong>{data.client.name}</strong></p>
            <p>{data.client.address}</p>
            {data.client.email && <p>E-mail: {data.client.email}</p>}
            {data.client.kvk && <p>KvK: {data.client.kvk}</p>}
            {data.client.btw && <p>BTW: {data.client.btw}</p>}
          </div>
        </div>
      </div>

      {/* Invoice Details */}
      <div style={{
        backgroundColor: styles.secondaryColor,
        padding: '15px',
        borderRadius: '8px',
        marginBottom: '30px',
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '20px',
      }}>
        <div>
          <strong>Factuurdatum:</strong><br />
          {formatDate(data.date)}
        </div>
        <div>
          <strong>Vervaldatum:</strong><br />
          {formatDate(data.dueDate)}
        </div>
        <div>
          <strong>Factuurnummer:</strong><br />
          {data.invoiceNumber}
        </div>
      </div>

      {/* Items Table */}
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        marginBottom: '20px',
        fontSize: '11px',
      }}>
        <thead>
          <tr style={{ backgroundColor: styles.primaryColor, color: styles.headerText }}>
            <th style={{ padding: '12px 8px', textAlign: 'left', fontWeight: 'bold' }}>
              OMSCHRIJVING
            </th>
            <th style={{ padding: '12px 8px', textAlign: 'center', fontWeight: 'bold', width: '80px' }}>
              AANTAL
            </th>
            <th style={{ padding: '12px 8px', textAlign: 'right', fontWeight: 'bold', width: '100px' }}>
              PRIJS
            </th>
            <th style={{ padding: '12px 8px', textAlign: 'center', fontWeight: 'bold', width: '80px' }}>
              BTW
            </th>
            <th style={{ padding: '12px 8px', textAlign: 'right', fontWeight: 'bold', width: '100px' }}>
              TOTAAL
            </th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, index) => (
            <tr key={index} style={{
              borderBottom: '1px solid #e5e7eb',
              backgroundColor: index % 2 === 0 ? '#ffffff' : styles.secondaryColor,
            }}>
              <td style={{ padding: '12px 8px' }}>{item.description}</td>
              <td style={{ padding: '12px 8px', textAlign: 'center' }}>{item.quantity}</td>
              <td style={{ padding: '12px 8px', textAlign: 'right' }}>
                {formatCurrency(item.unitPrice)}
              </td>
              <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                {item.vatRate === -1 ? 'Verlicht' : `${item.vatRate}%`}
              </td>
              <td style={{ padding: '12px 8px', textAlign: 'right', fontWeight: 'bold' }}>
                {formatCurrency(item.total)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '30px' }}>
        <div style={{ width: '300px' }}>
          <div style={{
            backgroundColor: styles.secondaryColor,
            padding: '20px',
            borderRadius: '8px',
            border: `2px solid ${styles.primaryColor}`,
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '8px',
              fontSize: '13px',
            }}>
              <span>Subtotaal (excl. BTW):</span>
              <span>{formatCurrency(data.totals.subtotal)}</span>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '12px',
              fontSize: '13px',
            }}>
              <span>{getVatText(data.vatRate)}:</span>
              <span>{formatCurrency(data.totals.vatAmount)}</span>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderTop: `2px solid ${styles.primaryColor}`,
              paddingTop: '12px',
              fontSize: '16px',
              fontWeight: 'bold',
              color: styles.primaryColor,
            }}>
              <span>TOTAAL (incl. BTW):</span>
              <span>{formatCurrency(data.totals.total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Info */}
      <div style={{
        backgroundColor: styles.primaryColor,
        color: styles.headerText,
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '20px',
      }}>
        <h3 style={{ margin: '0 0 15px 0', fontSize: '14px', fontWeight: 'bold' }}>
          BETAALGEGEVENS
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
          <div>
            <strong>IBAN:</strong><br />
            {data.paymentInfo.iban}
          </div>
          {data.paymentInfo.bic && (
            <div>
              <strong>BIC:</strong><br />
              {data.paymentInfo.bic}
            </div>
          )}
          {data.paymentInfo.bank && (
            <div style={{ gridColumn: 'span 2' }}>
              <strong>Bank:</strong> {data.paymentInfo.bank}
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      {data.notes && (
        <div style={{
          backgroundColor: styles.secondaryColor,
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '20px',
          fontSize: '11px',
        }}>
          <strong>Opmerkingen:</strong><br />
          {data.notes}
        </div>
      )}

      {/* Footer */}
      <div style={{
        textAlign: 'center',
        fontSize: '10px',
        color: '#666',
        borderTop: '1px solid #e5e7eb',
        paddingTop: '15px',
        marginTop: '30px',
      }}>
        <p style={{ margin: '0' }}>
          Graag binnen {Math.ceil((new Date(data.dueDate).getTime() - new Date(data.date).getTime()) / (1000 * 60 * 60 * 24))} dagen betalen onder vermelding van factuurnummer {data.invoiceNumber}
        </p>
        <p style={{ margin: '5px 0 0 0' }}>
          Bedankt voor uw vertrouwen • {data.company.name}
        </p>
      </div>
    </div>
  );
};

export const dutchInvoiceTemplates = [
  { id: 1, name: 'Klassiek Blauw', description: 'Professioneel blauw design met klassieke indeling' },
  { id: 2, name: 'Modern Groen', description: 'Fris groen design met moderne uitstraling' },
  { id: 3, name: 'Elegant Paars', description: 'Elegante paarse stijl voor premium uitstraling' },
  { id: 4, name: 'Professioneel Grijs', description: 'Zakelijk grijs design voor corporate gebruik' },
  { id: 5, name: 'Warm Oranje', description: 'Energiek oranje design met warme uitstraling' },
  { id: 6, name: 'Zakelijk Donkerblauw', description: 'Conservatief donkerblauw voor formele uitstraling' },
  { id: 7, name: 'Minimalistisch Zwart', description: 'Strak zwart design met minimale elementen' },
  { id: 8, name: 'Creatief Teal', description: 'Creatief teal design voor moderne bedrijven' },
];