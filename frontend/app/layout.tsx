import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CRM Lead Importer | GrowEasy",
  description: "AI-powered CSV importer that maps any lead export into the GrowEasy CRM format.",
};

// Prevents a flash of the wrong theme on load by applying the saved
// preference before React hydrates.
const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isDark = stored ? stored === 'dark' : prefersDark;
    if (isDark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-body min-h-screen antialiased">{children}</body>
    </html>
  );
}
