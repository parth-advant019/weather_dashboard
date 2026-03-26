"use client";
import { Geist, Geist_Mono } from "next/font/google";
import SideBar from "@/components/ui/SideBar";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({ children }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <html lang="en">
      <body className="flex overflow-x-hidden bg-[#c9d6e3]">
        <QueryClientProvider client={queryClient}>
          <SideBar />
          <div className="w-full p-4 md:p-8 ml-0 md:ml-64 pt-16 md:pt-8 overflow-x-hidden">
            {children}
          </div>
        </QueryClientProvider>
      </body>
    </html>
  );
}
