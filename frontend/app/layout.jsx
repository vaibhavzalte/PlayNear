import "./globals.css";
import Navbar from "@/components/Navbar";
import { Toaster } from "sonner";

export const metadata = {
  title: "PlayNear",
  description: "Find and book nearby sports courts and grounds",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <Navbar />
        <main className="max-w-5xl mx-auto p-4">{children}</main>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
