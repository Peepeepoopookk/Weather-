import type { Metadata } from 'next';
import { Nunito, Quicksand } from 'next/font/google';
import './globals.css';
import 'leaflet/dist/leaflet.css';
import { CityProvider } from '@/context/CityContext';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

const nunito = Nunito({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['300', '400', '600', '700', '800'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const quicksand = Quicksand({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Global Climate Dashboard',
  description: 'Real-time global weather intelligence — powered by WeatherAPI',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${nunito.variable} ${quicksand.variable}`}>
        <ErrorBoundary>
          <CityProvider>
            {children}
          </CityProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
