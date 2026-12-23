import "./globals.css"; 
import { ClerkProvider } from "@clerk/nextjs";
import { Space_Grotesk } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// Default metadata for the app.
export const metadata = {
  title: "QR Code Generator",
  description: "Generate QR codes for your links and information",
};

export default function RootLayout({ children }) {
  // Shared HTML shell for all pages.
  return (
    <html lang="en">
      <body className={spaceGrotesk.className}>
        <ClerkProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3200,
              style: {
                background: "#ffffff",
                color: "#1a1a1f",
                border: "1px solid rgba(26, 26, 31, 0.12)",
                borderRadius: "16px",
                boxShadow: "0 12px 30px rgba(26, 26, 31, 0.12)",
              },
            }}
          />
          <div className="app-shell flex min-h-screen flex-col">
            <Header />
            <div className="flex-1">{children}</div>
            <Footer />
          </div>
        </ClerkProvider>
      </body>
    </html>
  );
}
