import { Open_Sans, Poppins } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/layout/Navbar";
import SmoothScrollProvider from "@/components/layout/SmoothScrollProvider";
import Stepper from "@/components/common/Stepper";
import { Toaster } from "@/components/ui/sonner";

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-heading",
});

export const metadata = {
  title: "BusGo - Bus Ticket Booking",
  description: "Search bus trips, pick your seats and book tickets online.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${openSans.variable} ${poppins.variable}`}>
      <body className={`${openSans.className} min-h-screen bg-slate-50/90 text-slate-900`}>
        <AuthProvider>
          <SmoothScrollProvider>
            <Navbar />
            <Stepper />
            <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
          </SmoothScrollProvider>
        </AuthProvider>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
