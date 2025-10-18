'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CreatePDFInvoicePage() {
  const router = useRouter();

  useEffect(() => {
    // إعادة توجيه إلى الصفحة الجديدة
    router.replace('/invoices/create-real');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
}