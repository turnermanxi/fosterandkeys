import "./globals.css";
import { Fraunces, Inter } from "next/font/google";
import AppHeader from "@/components/AppHeader";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "Foster & Keys — Lead intelligence for property managers",
  description:
    "Every lead, scored, matched and followed up — automatically. Send clients one link; Foster & Keys handles first reply, property matching, tours and applications.",
};

export default function RootLayout({ children }) {
  const themeScript = `(() => {
    try {
      const saved = localStorage.getItem('fk-theme');
      const theme = saved === 'light' || saved === 'dark'
        ? saved
        : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      document.documentElement.dataset.theme = theme;
    } catch (_) {
      document.documentElement.dataset.theme = 'light';
    }
  })();`;

  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${fraunces.variable} ${inter.variable}`}>
        <AppHeader />
        {children}
      </body>
    </html>
  );
}