'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { 
  Home, 
  Users, 
  Building2, 
  FileText, 
  Calculator, 
  BarChart3, 
  Settings,
  Menu,
  X,
  LogOut,
  UserCheck,
  Receipt,
  Wallet,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  PiggyBank,
  Coins,
  DollarSign
} from 'lucide-react';

interface MenuItem {
  id: string;
  label: string;
  icon: any;
  href: string;
  permissions?: string[];
}

const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'الصفحة الرئيسية',
    icon: Home,
    href: '/dashboard',
  },
  {
    id: 'intermediaries',
    label: 'الوسطاء والممولين',
    icon: UserCheck,
    href: '/dashboard/intermediaries',
    permissions: ['manage_intermediaries'],
  },
  {
    id: 'clients',
    label: 'العملاء',
    icon: Users,
    href: '/dashboard/clients',
    permissions: ['manage_clients'],
  },
  {
    id: 'companies',
    label: 'شركاتنا',
    icon: Building2,
    href: '/dashboard/companies',
    permissions: ['manage_companies'],
  },
  {
    id: 'create-real-invoice',
    label: 'إنشاء فواتير حقيقية',
    icon: FileText,
    href: '/dashboard/invoices/create-real',
    permissions: ['create_invoices'],
  },
  {
    id: 'create-digital-invoice',
    label: 'إنشاء فاتورة رقمية',
    icon: Calculator,
    href: '/dashboard/invoices/create-digital',
    permissions: ['create_invoices'],
  },
  {
    id: 'pdf-invoices',
    label: 'سجل الفواتير PDF',
    icon: Receipt,
    href: '/dashboard/invoices/pdf',
    permissions: ['view_invoices'],
  },
  {
    id: 'digital-invoices',
    label: 'سجل الفواتير الرقمية',
    icon: CreditCard,
    href: '/dashboard/invoices/digital',
    permissions: ['view_invoices'],
  },
  {
    id: 'finance-dashboard',
    label: 'لوحة المالية',
    icon: Wallet,
    href: '/dashboard/finance',
    permissions: ['manage_finances'],
  },
  {
    id: 'finance-digital',
    label: 'المالية الرقمية',
    icon: TrendingUp,
    href: '/dashboard/finance/digital-invoice',
    permissions: ['manage_finances'],
  },
  {
    id: 'company-fund',
    label: 'صندوق الشركات',
    icon: PiggyBank,
    href: '/dashboard/finance/company-fund',
    permissions: ['manage_finances'],
  },
  {
    id: 'intermediary-accounts',
    label: 'حسابات الوسطاء',
    icon: Coins,
    href: '/dashboard/finance/intermediary-accounts',
    permissions: ['manage_finances'],
  },
  {
    id: 'expenses',
    label: 'المصاريف',
    icon: DollarSign,
    href: '/dashboard/finance/expenses',
    permissions: ['manage_finances'],
  },
  {
    id: 'finance-reports',
    label: 'التقارير المالية',
    icon: BarChart3,
    href: '/dashboard/finance/reports',
    permissions: ['view_reports'],
  },
  {
    id: 'unpaid-invoices-report',
    label: 'كشف الفواتير غير المدفوعة',
    icon: AlertTriangle,
    href: '/dashboard/reports/unpaid-invoices',
    permissions: ['view_reports'],
  },
  {
    id: 'entity-report',
    label: 'كشف وسيط / ممول / شركة',
    icon: UserCheck,
    href: '/dashboard/reports/entity-report',
    permissions: ['view_reports'],
  },
  {
    id: 'company-profits',
    label: 'كشف الأرباح الخاصة بشركة',
    icon: TrendingUp,
    href: '/dashboard/reports/company-profits',
    permissions: ['view_reports'],
  },
  {
    id: 'settings',
    label: 'الإعدادات',
    icon: Settings,
    href: '/dashboard/settings',
    permissions: ['system_settings'],
  },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout, hasPermission } = useAuth();

  const filteredMenuItems = menuItems.filter(item => {
    if (!item.permissions) return true;
    return item.permissions.some(permission => hasPermission(permission));
  });

  const handleLogout = () => {
    logout();
    setIsOpen(false);
  };

  return (
    <>
      {/* Hamburger button */}
      <Button
        variant="ghost"
        size="sm"
        className="fixed top-4 right-4 z-50 lg:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </Button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed right-0 top-0 h-full w-80 bg-white border-l border-gray-200 z-40 transform transition-transform duration-300 ease-in-out custom-scrollbar overflow-y-auto',
          isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0',
          className
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold text-gray-900">
                نظام إدارة الفواتير
              </h1>
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden"
                onClick={() => setIsOpen(false)}
              >
                <X size={16} />
              </Button>
            </div>
            {user && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-900">{user.fullName}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
                <div className="mt-1">
                  <span className={cn(
                    'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
                    user.role === 'admin' 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-blue-100 text-blue-800'
                  )}>
                    {user.role === 'admin' ? 'مدير النظام' : 'موظف'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4">
            <ul className="space-y-2">
              {filteredMenuItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;

                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-700'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      )}
                    >
                      <Icon size={20} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={handleLogout}
            >
              <LogOut size={20} />
              <span>تسجيل الخروج</span>
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content spacer */}
      <div className="lg:mr-80" />
    </>
  );
}