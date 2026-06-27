import { Poppins } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthContext";
import { CartProvider } from "@/components/CartContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Toaster } from "sonner";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppWidget from "@/components/WhatsAppWidget";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata = {
  title: {
    default: "Make My Propertyz - Best Property Portal in Bangalore",
    template: "%s | Make My Propertyz",
  },
  description: "Discover exclusive villas, apartments, and plots in Bangalore. Zero brokerage, verified listings, and 24/7 support.",
  keywords: ["real estate Bangalore", "luxury villas Bangalore", "apartments in HSR Layout", "plots in Devanahalli", "property portal Bangalore"],
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${poppins.variable} font-poppins antialiased`}>
        <AuthProvider>
          <CartProvider>
            <ScrollToTop />
            <div className="min-h-screen flex flex-col bg-neutral-50 mb-16 md:mb-0">
              <Header />
              <main className="flex-1">
                {children}
              </main>
              <Footer />
            </div>
            <MobileBottomNav className="md:hidden" />
            <WhatsAppWidget />
            <Toaster position="top-right" duration={2000} />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

