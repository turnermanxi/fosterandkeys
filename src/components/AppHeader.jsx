"use client";

import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ThemeToggle";

/**
 * App header for the product shell (dashboard, login, wizard, etc.).
 * Hidden on the marketing landing page (/) so the landing owns its own nav.
 */
export default function AppHeader() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <header className="app-header">
      <a href="/" className="app-header__brand">
        <span className="app-header__mark">R</span>
        <span>
          <h1>Realate</h1>
          <small>Lead intelligence</small>
        </span>
      </a>
      <ThemeToggle />
    </header>
  );
}