import './globals.css';
import ClientProviders from '@/components/ClientProviders';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Outfit } from "next/font/google";
import { cn } from "@/lib/utils";

const outfit = Outfit({subsets:['latin'],variable:'--font-sans'});

export const metadata = {
  title: 'Township Dining',
  description: 'Township Dining meal registration and management',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="bumblebee" suppressHydrationWarning className={cn("font-sans", outfit.variable)}>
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
