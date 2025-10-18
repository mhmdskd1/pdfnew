import { NextRequest, NextResponse } from 'next/server';

// Mock client data (in real app, this would come from database)
const mockClientDetails = {
  '1': {
    id: '1',
    name: 'شركة أمستردام للتجارة',
    email: 'info@amsterdam-trade.nl',
    phone: '+31-20-123-4567',
    address: 'Damrak 123, 1012 AB Amsterdam, Netherlands',
    iban: 'NL91ABNA0417164300',
    swift: 'ABNANL2A',
    bic: 'ABNANL2AXXX',
    kvk: '68844905',
    btw: 'NL868499146B01',
    client_type: 'eu',
    country: 'Netherlands',
    created_at: '2024-01-15',
    status: 'active',
    notes: 'عميل مميز، دفعات منتظمة',
  },
  '2': {
    id: '2',
    name: 'مؤسسة روتردام للشحن',
    email: 'contact@rotterdam-shipping.nl',
    phone: '+31-10-987-6543',
    address: 'Wilhelminaplein 1, 3072 DE Rotterdam, Netherlands',
    iban: 'NL20INGB0001234567',
    swift: 'INGBNL2A',
    bic: 'INGBNL2AXXX',
    kvk: '12345678',
    btw: 'NL123456789B01',
    client_type: 'eu',
    country: 'Netherlands',
    created_at: '2024-01-10',
    status: 'active',
    notes: 'شركة شحن كبيرة',
  },
  '3': {
    id: '3',
    name: 'شركة دبي للاستيراد والتصدير',
    email: 'sales@dubai-import.ae',
    phone: '+971-4-123-4567',
    address: 'Sheikh Zayed Road, Dubai, UAE',
    iban: 'AE070331234567890123456',
    swift: 'EBILAEAD',
    bic: 'EBILAEAD033',
    client_type: 'non-eu',
    country: 'UAE',
    created_at: '2024-01-08',
    status: 'active',
    notes: 'عميل من الشرق الأوسط',
  },
};

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const clientId = params.id;
    
    const client = mockClientDetails[clientId as keyof typeof mockClientDetails];
    
    if (!client) {
      return NextResponse.json(
        { error: 'العميل غير موجود', success: false },
        { status: 404 }
      );
    }

    return NextResponse.json({
      client: client,
      success: true,
    });
  } catch (error) {
    console.error('Client fetch error:', error);
    return NextResponse.json(
      { error: 'خطأ في جلب بيانات العميل', success: false },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const clientId = params.id;
    const body = await request.json();
    
    const existingClient = mockClientDetails[clientId as keyof typeof mockClientDetails];
    
    if (!existingClient) {
      return NextResponse.json(
        { error: 'العميل غير موجود', success: false },
        { status: 404 }
      );
    }

    // In a real app, update the database
    const updatedClient = {
      ...existingClient,
      ...body,
      updated_at: new Date().toISOString(),
    };

    return NextResponse.json({
      client: updatedClient,
      message: 'تم تحديث بيانات العميل بنجاح',
      success: true,
    });
  } catch (error) {
    console.error('Client update error:', error);
    return NextResponse.json(
      { error: 'خطأ في تحديث بيانات العميل', success: false },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const clientId = params.id;
    
    const client = mockClientDetails[clientId as keyof typeof mockClientDetails];
    
    if (!client) {
      return NextResponse.json(
        { error: 'العميل غير موجود', success: false },
        { status: 404 }
      );
    }

    // In a real app, delete from database
    // delete mockClientDetails[clientId];

    return NextResponse.json({
      message: 'تم حذف العميل بنجاح',
      success: true,
    });
  } catch (error) {
    console.error('Client delete error:', error);
    return NextResponse.json(
      { error: 'خطأ في حذف العميل', success: false },
      { status: 500 }
    );
  }
}