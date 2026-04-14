import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { AuthProvider } from "./context/AuthContext";
import MainLayout from "./components/MainLayout";
import { Navbar } from "./components/Navbar";
import "./globals.css";


import { Inter } from 'next/font/google';
const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Flight Agency',
  description: 'Premium B2B & B2C Flight Booking Platform',
};


export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {

  const resolvedParams = await params;
  const locale = resolvedParams.locale;


  const messages = await getMessages();


  const dir = locale === 'ar-IQ' ? 'rtl' : 'ltr';

  return (

    <html lang={locale} dir={dir}>
      <body className={`${inter.className} bg-slate-50 text-slate-800`}>
        <NextIntlClientProvider messages={messages} locale={locale}>
          <AuthProvider>
            <Navbar />
            <main>{children}</main>
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}