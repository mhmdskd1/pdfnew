'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function CreateCompanyPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to main companies page where the dialog will open
    router.push('/companies');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">جاري التحويل...</h1>
        <p className="text-muted-foreground">سيتم نقلك إلى صفحة إدارة الشركات</p>
      </div>
    </div>
  );
}