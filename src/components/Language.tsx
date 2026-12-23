"use client";

import { createContext, useContext } from "react";
import messages from "./messages.json";

type Locale = "en" | "az" | "tr" | "ru";
const LocaleContext = createContext<Locale>("en");

export function Language({lang, children}: {lang: Locale; children: React.ReactNode}) {
  return <LocaleContext.Provider value={lang}>{children}</LocaleContext.Provider>;
}

export function useLanguage() {
  const lang = useContext(LocaleContext);
  function t(key:string):string {
    if (lang === "en") return key;
    const row = messages[key as keyof typeof messages];
    if (Array.isArray(row)) return row[{az:0,tr:1,ru:2}[lang]];
    if (/^(No|After|Since|Episode) /.test(key)) {
      const [prefix,...rest] = key.split(" ");
      return t(prefix)+" "+t(rest.join(" "));
    }
    if (key.endsWith(" min")) return key.slice(0,-3)+t("min");
    return key;
  }
  return {lang,t};
}
