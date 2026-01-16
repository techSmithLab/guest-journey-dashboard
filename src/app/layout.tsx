import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from '@/components/providers/toast-provider'

export const metadata: Metadata = {
  title: "Guest Journey Dashboard",
  description: "AI-powered guest experience management and journey visualization",
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        <ToastProvider />
      </body>
    </html>
  );
}
