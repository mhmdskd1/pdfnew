import { Sidebar } from '@/components/sidebar';

export default function ReportsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <main className="lg:mr-80">
        {children}
      </main>
    </div>
  );
}