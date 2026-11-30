import type { Metadata, Viewport } from "next";
import { Figtree, Syne } from "next/font/google";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["600", "700", "800"],
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Brigade — AI employees for every role",
  description:
    "Hire specialized AI employees with a shared Brain, automations, and an app builder. Works on web and mobile.",
  applicationName: "Brigade",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Brigade",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f5c57",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${syne.variable} ${figtree.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
