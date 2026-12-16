import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/layout/Navbar";
import Stepper from "@/components/common/Stepper";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
});

export const metadata = {
  title: "BusGo - Bus Ticket Booking",
  description: "Search bus trips, pick your seats and book tickets online.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body className={`${inter.className} min-h-screen bg-slate-50/90 text-slate-900`}>
        <AuthProvider>
          <Navbar />
          <Stepper />
          <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">{children}</main>
        </AuthProvider>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
