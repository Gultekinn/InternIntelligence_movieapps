"use client";
import { useLanguage } from "@/components/Language";
import Link from "next/link";

export default function Footer() {
  const { t } = useLanguage();
  return <footer className="flex flex-wrap gap-5 border-t border-white/10 px-[5%] py-8 text-sm text-zinc-400">
    <Link href="/" className="mr-auto font-bold text-white">Flixor</Link>
    <Link href="/about">{t("About")}</Link>
    <Link href="/blog">{t("Blog")}</Link>
    <Link href="/contact">{t("Contact")}</Link>
  </footer>;
}
