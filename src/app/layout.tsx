import { cookies } from "next/headers";
import { Language } from "@/components/Language";
import { Suspense } from 'react';
import './globals.css';
import './luxury.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Providers } from '@/redux/Providers'; 

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    const value = (await cookies()).get("flixorLang")?.value;
    const lang = value === "ru" || value === "tr" || value === "az" ? value : "en";
    return (
        <html lang={lang}>
            <body>
                <Language lang={lang}><Providers>
                    <Suspense><Navbar /></Suspense>
                    <main>{children}</main>
                    <Footer />
                </Providers></Language>
            </body>
        </html>
    );
}
import { origin } from "./seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  applicationName: "Flixor",
};
