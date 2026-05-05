import "./globals.css";
import UserHydrator from "@/components/UserHydrator";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// Default metadata for the app.
export const metadata = {
  title: "QR Code Generator",
  description: "Generate QR codes for your links and information",
};

export default function RootLayout({ children }) {
  // Shared HTML shell for all pages.
  return (
    <html lang="en">
      <body>
        <UserHydrator />
        <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900">
          <Header />
          <div className="flex-1">{children}</div>
          <Footer />
        </div>
      </body>
    </html>
  );
}
