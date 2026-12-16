import type { Metadata } from "next";
import { Bricolage_Grotesque, Outfit } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
});

const body = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PizzaHub — Fresh pizza from local kitchens",
  description:
    "PizzaHub is a pizza marketplace where customers order from independent vendors and vendors grow their pizzerias.",
};

const themeScript = `(function(){try{var t=localStorage.getItem('pizzahub-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
        <Toaster
          position="top-center"
          toastOptions={{
            className:
              "rounded-xl border border-border bg-card px-4 py-3 text-sm text-card-foreground shadow-xl",
            duration: 3000,
          }}
        />
      </body>
    </html>
  );
}
