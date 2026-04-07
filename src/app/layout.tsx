import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { AppProvider } from '@/components/providers/AppProvider';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { ToastContainer } from '@/components/ui/ToastContainer';

export const metadata: Metadata = {
  title: 'SpendLens — Personal Expense Tracker',
  description: 'Monitor every transaction, bill, and spending pattern in real-time. Take control of your finances with SpendLens.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>
        <AuthProvider>
          <AppProvider>
            <div className="app-layout">
              <Sidebar />
              <main className="main-content">
                <Header />
                <div className="page-container">
                  {children}
                </div>
              </main>
            </div>
            <ToastContainer />
          </AppProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
