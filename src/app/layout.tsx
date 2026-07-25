import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";

import { QueryProvider } from "@/lib/query-client";
import { Footer } from "@/components/shared/footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "LeadDesk Mini | Digital Heroes",
  description:
    "Capture, track, and manage inbound leads — built for the Digital Heroes Full Stack internship task.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider afterSignOutUrl="/">
      <html lang="en">
        <body className="flex min-h-screen flex-col antialiased">
          <QueryProvider>
            <div className="flex-1">{children}</div>
            <Footer />
            <Toaster richColors position="top-right" />
          </QueryProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
