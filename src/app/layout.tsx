import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import SocialAuthToast from "@/components/auth/SocialAuthToast";
import Footer from "@/components/layout/Footer";
import FooterGate from "@/components/layout/FooterGate";
import Navbar from "@/components/layout/Navbar";
import Toaster from "@/components/ui/Toaster";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/constants";
import { THEME_SCRIPT } from "@/lib/theme";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} | Digital Product Marketplace`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_TAGLINE,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={outfit.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <FooterGate>
          <Footer />
        </FooterGate>
        <Toaster />
        <SocialAuthToast />
      </body>
    </html>
  );
}
