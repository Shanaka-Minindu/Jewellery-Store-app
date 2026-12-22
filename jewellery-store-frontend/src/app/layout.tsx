import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { Toaster } from "sonner";
import { CartDrawer } from "@/components/CartDrawer";
import { NavBar } from "@/components/NavBar";
import { NavDrawer } from "@/components/NavDrawer";
import { Footer } from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import { GoogleAuthProvider } from "@/components/providers/GoogleAuthProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Ruby and Rue",
  description: "Enterprise Online Jewellery Store",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light bg-white text-neutral-900">
      <body
        className={`${inter.className} bg-white text-neutral-900 antialiased min-h-screen overflow-x-hidden`}
      >
        
        <CartDrawer />
        <NavDrawer />
        <Toaster position="top-right" richColors />

        {/* Wrap Header in Suspense to satisfy client-side hooks like usePathname during prerender */}
        <Suspense fallback={<div className="h-20 bg-white" />}>
          <ScrollToTop />
          <NavBar />
          <GoogleAuthProvider>
          <main className="bg-white min-h-screen">{children}</main>
          </GoogleAuthProvider>
          
          <Footer />
        </Suspense>
      </body>
    </html>
  );
}