'use client';

import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AddCustomerDialog } from '@/components/AddCustomerDialog';
import { Contact } from '@/lib/schemas/contact';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Users, 
  Mail, 
  Phone, 
  MapPin, 
  CreditCard,
  Building,
  Globe,
  Search,
  Filter
} from 'lucide-react';

function ClientsPageContent() {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  // استخدام React Query لجلب البيانات
  const { data: contactsData, isLoading, error, refetch } = useQuery({
    queryKey: ['/api/clients'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/clients');
      return response.json();
    },
  });

  const contacts: Contact[] = contactsData?.contacts || [];

  const handleEdit = (contact: Contact) => {
    setEditingContact(contact);
    setIsDialogOpen(true);
  };

  const handleDelete = async (contactId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا العميل؟')) return;

    try {
      await apiRequest('DELETE', `/api/contacts/${contactId}`);
      refetch();
    } catch (err) {
      console.error('Error deleting contact:', err);
    }
  };

  const handleCustomerAdded = () => {
    refetch();
  };

  const getClientTypeBadge = (contact: Contact) => {
    const hasEuData = contact.btwNumber || contact.kvkNumber;
    return hasEuData 
      ? <Badge className="bg-blue-500">الاتحاد الأوروبي</Badge>
      : <Badge className="bg-green-500">خارج الاتحاد</Badge>;
  };

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = searchTerm === '' || 
      contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (contact.email && contact.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (contact.kvkNumber && contact.kvkNumber.includes(searchTerm)) ||
      (contact.btwNumber && contact.btwNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const hasEuData = contact.btwNumber || contact.kvkNumber;
    const contactType = hasEuData ? 'eu' : 'non-eu';
    const matchesType = typeFilter === '' || contactType === typeFilter;
    
    return matchesSearch && matchesType;
  });

  const totalStats = {
    total_contacts: contacts.length,
    eu_contacts: contacts.filter(c => c.btwNumber || c.kvkNumber).length,
    non_eu_contacts: contacts.filter(c => !c.btwNumber && !c.kvkNumber).length,
    active_contacts: contacts.length,
  };

  if (isLoading) {
    return <div className="p-6">جاري تحميل البيانات...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">خطأ في تحميل البيانات: {error.message}</div>;
  }
  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">إدارة العملاء</h1>
          <p className="text-muted-foreground">
            إضافة وإدارة العملاء مع التحقق من البيانات التجارية
          </p>
        </div>
        <Button 
          className="flex items-center gap-2" 
          onClick={() => {
            setEditingContact(null);
            setIsDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          إضافة عميل جديد
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي العملاء</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStats.total_contacts}</div>
            <p className="text-xs text-muted-foreground">
              {totalStats.active_contacts} نشط
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الاتحاد الأوروبي</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{totalStats.eu_contacts}</div>
            <p className="text-xs text-muted-foreground">
              عميل أوروبي
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">خارج الاتحاد</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{totalStats.non_eu_contacts}</div>
            <p className="text-xs text-muted-foreground">
              عميل دولي
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">نشط هذا الشهر</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{totalStats.active_contacts}</div>
            <p className="text-xs text-muted-foreground">
              عميل نشط
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة العملاء</CardTitle>
          <CardDescription>عرض وإدارة جميع العملاء المسجلين</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search and Filter */}
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="البحث عن عميل..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="فلترة حسب النوع" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">جميع الأنواع</SelectItem>
                <SelectItem value="eu">الاتحاد الأوروبي</SelectItem>
                <SelectItem value="non-eu">خارج الاتحاد</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Contacts Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>العميل</TableHead>
                  <TableHead>النوع</TableHead>
                  <TableHead>البيانات التجارية</TableHead>
                  <TableHead>البيانات المصرفية</TableHead>
                  <TableHead>تاريخ الإضافة</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContacts.map((contact) => (
                  <TableRow key={contact.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{contact.name}</div>
                        {contact.email && (
                          <div className="text-sm text-muted-foreground flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {contact.email}
                          </div>
                        )}
                        {contact.phone && (
                          <div className="text-sm text-muted-foreground flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {contact.phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getClientTypeBadge(contact)}
                    </TableCell>
                    <TableCell>
                      {(contact.btwNumber || contact.kvkNumber) ? (
                        <div className="space-y-1">
                          {contact.kvkNumber && (
                            <div className="text-xs">
                              <span className="font-medium">KVK:</span> {contact.kvkNumber}
                            </div>
                          )}
                          {contact.btwNumber && (
                            <div className="text-xs">
                              <span className="font-medium">BTW:</span> {contact.btwNumber}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-xs">
                          <span className="font-medium">IBAN:</span> {contact.iban.substring(0, 10)}...
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        {new Date(contact.createdAt).toLocaleDateString('ar-SA')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(contact)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(contact.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredContacts.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              لا توجد نتائج مطابقة لبحثك
            </div>
          )}
        </CardContent>
      </Card>

      {/* Customer Dialog */}
      <AddCustomerDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        existingContact={editingContact}
        onCustomerAdded={handleCustomerAdded}
      />
    </div>
  );
}

export default function ClientsPage() {
  return (
    <QueryClientProvider client={queryClient}>
      <ClientsPageContent />
    </QueryClientProvider>
  );
}