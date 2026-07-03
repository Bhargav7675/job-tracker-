import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover" as const,
  themeColor: "#0b0c14",
};

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description: BRAND.shortDescription,
  applicationName: BRAND.name,
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: BRAND.name,
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
  openGraph: {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.shortDescription,
    siteName: BRAND.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.shortDescription,
  },
};

const themeInitScript = `
(function(){
  try {
    var key = 'trackora_accent';
    var themes = {
      violet: { b300:'#c4b5fd', b400:'#a78bfa', b500:'#8b5cf6', b600:'#7c3aed', b700:'#6d28d9', rgb:'139, 92, 246', sec:'6, 182, 212' },
      blue: { b300:'#93c5fd', b400:'#60a5fa', b500:'#3b82f6', b600:'#2563eb', b700:'#1d4ed8', rgb:'59, 130, 246', sec:'139, 92, 246' },
      cyan: { b300:'#67e8f9', b400:'#22d3ee', b500:'#06b6d4', b600:'#0891b2', b700:'#0e7490', rgb:'6, 182, 212', sec:'139, 92, 246' },
      emerald: { b300:'#6ee7b7', b400:'#34d399', b500:'#10b981', b600:'#059669', b700:'#047857', rgb:'16, 185, 129', sec:'59, 130, 246' },
      rose: { b300:'#fda4af', b400:'#fb7185', b500:'#f43f5e', b600:'#e11d48', b700:'#be123c', rgb:'244, 63, 94', sec:'139, 92, 246' },
      amber: { b300:'#fcd34d', b400:'#fbbf24', b500:'#f59e0b', b600:'#d97706', b700:'#b45309', rgb:'245, 158, 11', sec:'139, 92, 246' },
      orange: { b300:'#fdba74', b400:'#fb923c', b500:'#f97316', b600:'#ea580c', b700:'#c2410c', rgb:'249, 115, 22', sec:'139, 92, 246' }
    };
    var id = localStorage.getItem(key) || 'violet';
    var t = themes[id] || themes.violet;
    var r = document.documentElement;
    r.dataset.theme = id;
    r.style.setProperty('--brand-300', t.b300);
    r.style.setProperty('--brand-400', t.b400);
    r.style.setProperty('--brand-500', t.b500);
    r.style.setProperty('--brand-600', t.b600);
    r.style.setProperty('--brand-700', t.b700);
    r.style.setProperty('--brand-rgb', t.rgb);
    r.style.setProperty('--brand-secondary-rgb', t.sec);
    r.style.setProperty('--primary', t.b500);
    r.style.setProperty('--accent', t.b600);
    r.style.setProperty('--ring', t.b500);
    r.style.setProperty('--glow', 'rgba(' + t.rgb + ', 0.15)');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${plusJakarta.variable} h-full antialiased dark`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="h-full overflow-hidden bg-background text-foreground">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
