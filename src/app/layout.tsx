import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import { env } from "@/lib/env";
import { ThemeProvider } from "@/lib/theme/theme-provider";
import "@/app/globals.css";

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans"
});

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display"
});

const themeScript = `
  (function () {
    try {
      var stored = localStorage.getItem("feedbird-theme");
      var theme = stored === "light" || stored === "dark"
        ? stored
        : "${env.defaultTheme}";
      document.documentElement.dataset.theme = theme;
      document.documentElement.classList.toggle("dark", theme === "dark");
    } catch (error) {}
  })();
`;

export const metadata: Metadata = {
  title: {
    default: env.appName,
    template: `%s · ${env.appName}`
  },
  description: "Dashboard personnel de veille informatique connecté à FreshRSS"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${sans.variable} ${display.variable} antialiased`}>
        <ThemeProvider defaultTheme={env.defaultTheme}>{children}</ThemeProvider>
      </body>
    </html>
  );
}
