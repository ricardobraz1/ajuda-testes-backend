import type { Metadata } from "next";
import { Roboto, Montserrat, Roboto_Mono } from "next/font/google";
import "./globals.css";
import { ReactQueryClientProvider } from "../components/ReactQueryClient/ReactQueryClient";
import { DispositivosProvider } from "@/components/dispositivosProvider/dispositivosProvider";
import Navbar from "@/components/Navbar/Navbar";
import { Toaster } from "sonner";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["700", "900"],
  variable: "--font-montserrat",
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-roboto-mono",
});

export const metadata: Metadata = {
  title: "Moto Match",
  description: "Sistema com IA para recomendação de celulares motorola",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-br">
      <body
        className={`${roboto.variable} ${montserrat.variable} ${robotoMono.variable} antialiased`}
      >
        <ReactQueryClientProvider>
          <Navbar />
          <DispositivosProvider>{children}</DispositivosProvider>
          <Toaster richColors position="top-right" />
        </ReactQueryClientProvider>
      </body>
    </html>
  );
}
