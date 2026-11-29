import './globals.css';
import ClientProviders from '@/components/ClientProviders';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Township Dining',
  description: 'Township Dining meal registration and management',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="bumblebee" suppressHydrationWarning>
      <body>
        <ClientProviders>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1 py-2">{children}</main>
            <Footer />
          </div>
        </ClientProviders>
      </body>
    </html>
  );
}
