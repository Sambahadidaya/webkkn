import { Suspense } from 'react';
import './globals.css';
import { APP_CONFIG } from '@/config/appConfig';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { NavigationProgressBar } from '@/components/layout/NavigationProgressBar';
import { PWA_THEME_COLOR } from '@/ui/theme';

export const metadata = {
  title: {
    default: `${APP_CONFIG.siteName} — ${APP_CONFIG.siteTagline}`,
    template: `%s | ${APP_CONFIG.siteName}`,
  },
  description: APP_CONFIG.siteDescription,
  manifest: '/manifest.webmanifest',
};

export const viewport = {
  themeColor: PWA_THEME_COLOR,
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="bg-canvas text-text-primary font-sans antialiased">
        <ThemeProvider>
          <Suspense fallback={null}>
            <NavigationProgressBar />
          </Suspense>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
