import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "PatientSync — Real-Time Patient Registration",
  description:
    "A modern, real-time patient registration system. Patients fill forms while staff monitors entries live — all synchronized instantly via WebSocket.",
  keywords: ["patient", "registration", "real-time", "healthcare", "form"],
};

import { LanguageProvider } from "@/context/LanguageContext";

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#FAFBFC] text-slate-800 overflow-x-hidden">
        <LanguageProvider>
          <Navbar />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
