"use client";

import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { Check, ChevronDown } from "lucide-react";
import { useLanguage } from "./Language";

const languages = [
  {code:"az", name:"Azərbaycan dili"},
  {code:"en", name:"English"},
  {code:"tr", name:"Türkçe"},
  {code:"ru", name:"Русский"},
] as const;

type Code = typeof languages[number]["code"];

function Flag({code}: {code: Code}) {
  return <svg aria-hidden="true" width="21" height="14" viewBox="0 0 30 20" className="shrink-0 rounded-[3px]">
    {code === "az" && <>
      <path fill="#00a4d6" d="M0 0h30v20H0z"/>
      <path fill="#ed2939" d="M0 6.67h30v6.66H0z"/>
      <path fill="#00a651" d="M0 13.33h30V20H0z"/>
      <circle cx="13.8" cy="10" r="2.85" fill="white"/>
      <circle cx="14.6" cy="10" r="2.35" fill="#ed2939"/>
      <path fill="white" d="M17.5 8l.38 1.08 1.04-.5-.5 1.04L19.5 10l-1.08.38.5 1.04-1.04-.5L17.5 12l-.38-1.08-1.04.5.5-1.04L15.5 10l1.08-.38-.5-1.04 1.04.5z"/>
    </>}
    {code === "en" && <>
      <path fill="#012169" d="M0 0h30v20H0z"/>
      <path stroke="white" strokeWidth="4" d="M0 0l30 20M0 20L30 0"/>
      <path stroke="#c8102e" strokeWidth="1.5" d="M0 0l30 20M0 20L30 0"/>
      <path stroke="white" strokeWidth="7" d="M15 0v20M0 10h30"/>
      <path stroke="#c8102e" strokeWidth="4" d="M15 0v20M0 10h30"/>
    </>}
    {code === "tr" && <>
      <path fill="#e30a17" d="M0 0h30v20H0z"/>
      <circle cx="11" cy="10" r="5" fill="white"/>
      <circle cx="12.3" cy="10" r="4" fill="#e30a17"/>
      <path fill="white" d="M15.4 10l4.6-1.5-2.85 3.92V7.58L20 11.5z"/>
    </>}
    {code === "ru" && <>
      <path fill="white" d="M0 0h30v20H0z"/>
      <path fill="#0039a6" d="M0 6.67h30V20H0z"/>
      <path fill="#d52b1e" d="M0 13.33h30V20H0z"/>
    </>}
  </svg>;
}

export default function LanguageMenu() {
  const {lang,t} = useLanguage();
  return <Menu as="div" className="language-menu relative shrink-0">
    <MenuButton aria-label={t("Language")+" · "+lang.toUpperCase()}
      className="flex h-10 items-center gap-2 rounded-lg px-2 text-sm font-semibold hover:bg-white/5 data-[open]:bg-white/10">
      <Flag code={lang}/>{lang.toUpperCase()}
      <ChevronDown size={14} className="text-zinc-400"/>
    </MenuButton>
    <MenuItems className="absolute right-0 top-full z-50 mt-2 w-52 rounded-xl bg-[#1b1b20] p-1.5 shadow-2xl shadow-black/60 ring-1 ring-white/10">
      {languages.map(({code,name}) => <MenuItem key={code}>
        <button lang={code} aria-current={lang === code ? "true" : undefined}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-200 data-[focus]:bg-white/10 aria-[current=true]:bg-white/5"
          onClick={() => {
            if (code === lang) return;
            document.cookie = "flixorLang="+code+"; Path=/; Max-Age=31536000; SameSite=Lax";
            window.location.reload();
          }}>
          <Flag code={code}/>{name}
          {code === lang && <Check className="ml-auto" size={16}/>}
        </button>
      </MenuItem>)}
    </MenuItems>
  </Menu>;
}
