import type { Metadata, Viewport } from 'next';
import { Geist, Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/components/ui/theme-provider';
import { APP } from '@/constants';
import './globals.css';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ChatPatternBackground } from '@/components/background/chat-pattern-background';
import { InputGuards } from '@/components/layout/InputGuards';
import { ConfirmDialogHost } from '@/components/ui/confirm-dialog';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  metadataBase: new URL(APP.url),
  title: APP.name,
  description: APP.description,
  applicationName: APP.name,
  openGraph: {
    type: 'website',
    siteName: APP.name,
    title: APP.name,
    description: APP.description,
    images: ['/icon-512.png'],
  },
  twitter: { card: 'summary', title: APP.name, description: APP.description },
};

// viewportFit: 'cover' is what makes env(safe-area-inset-*) resolve to real
// values instead of 0 — required for content to sit correctly behind the
// notch/status bar on native (Capacitor) screens.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full font-[family-name:var(--font-inter,var(--font-geist))]">
        <InputGuards />
        <ConfirmDialogHost />
        <ThemeProvider>
          <TooltipProvider>
            <ChatPatternBackground>{children}</ChatPatternBackground>
          </TooltipProvider>
        </ThemeProvider>
        <Toaster
          position="bottom-right"
          richColors
          offset={{ bottom: "calc(var(--sab, 0px) + 16px)", right: 16 }}
          mobileOffset={{ bottom: "calc(var(--sab, 0px) + 76px)", right: 12, left: 12 }}
        />
      </body>
    </html>
  );
}
