import "../styles/globals.css";
import { Inter } from "next/font/google";
import BottomNav from "@/components/BottomNav";

const inter = Inter({ subsets: ["latin"] });

export const metadata = { title: "Todo-Connect", description: "Shared & private wellbeing tasks" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
  <link rel="manifest" href="/manifest.json" />
  <meta name="theme-color" content="#4f46e5" />

  {/* iOS specific */}
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <link rel="apple-touch-icon" href="/icon-192.png" />
</head>
      <body className={`${inter.className} bg-linear-to-b from-white to-gray-50 min-h-screen`}>
        <main className="pb-20">{children}</main>
        <BottomNav />
      </body>
    </html>
  );
}