import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { I18nProvider } from "@/components/i18n";
import { LanguageToggle } from "@/components/language-toggle";
import { HeaderTagline } from "@/components/header-tagline";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Smart Tourist Safety Monitoring System",
  description: "Real-time monitoring and incident response dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}>
        <I18nProvider>
          <ThemeProvider>
            <div className="min-h-dvh flex flex-col">
              <header className="sticky top-0 z-30 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between gap-2">
                  <div className="flex-1" />
                  <HeaderTagline />
                  <div className="flex-1 flex items-center justify-end gap-2">
                    <LanguageToggle />
                    <ThemeToggle />
                  </div>
                </div>
              </header>
              <main className="flex-1">{children}</main>
              <Toaster />
            </div>
          </ThemeProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
