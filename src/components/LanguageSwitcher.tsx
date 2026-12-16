"use client";

import { useState } from "react";
import "../styles/language-switcher.css";

export default function LanguageSwitcher({ locale = "en" }: { locale?: "en" | "es" }) {
  const [current, setCurrent] = useState<"en" | "es">(locale);

  function handleSwitch(locale: "en" | "es") {
    if (locale === current) return;
    document.cookie = `locale=${locale}; path=/; max-age=31536000`;
    // Drop ?lang= from a shared link, or it would switch the language right back. Otherwise reload:
    // assigning the same URL with a #hash (e.g. #about) only scrolls, it doesn't reload.
    const url = new URL(window.location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.delete("lang");
      window.location.assign(url);
    } else {
      window.location.reload();
    }
  }

  return (
    <div className="lang-switcher">
      <button
        className={`lang-btn ${current === "en" ? "lang-btn--active" : ""}`}
        onClick={() => handleSwitch("en")}
      >
        EN
      </button>
      <span className="lang-divider">|</span>
      <button
        className={`lang-btn ${current === "es" ? "lang-btn--active" : ""}`}
        onClick={() => handleSwitch("es")}
      >
        ES
      </button>
    </div>
  );
}
