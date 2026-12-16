import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import LanguageSwitcher from "../../components/LanguageSwitcher";
import { getLocale } from "../../lib/locale";
import { mc } from "../../lib/mediaclub-translations";
import "../../styles/site-layout.css";
import "../../styles/blog.css";
import "../../styles/mediaclub.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.bisonrecords.co"),
  title: "Bison Media Club",
  description: "Reviews and notes on movies and more from the people behind Bison Records.",
};

export default async function MediaClubLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const tr = mc(locale);
  return (
    <div className="site-layout mc-root">
      <main>
        <header className="mc-header">
          <Link href="/bisonmediaclub" className="mc-header__brand">
            <Image src="/bmc-logo.png" alt="Bison Media Club" width={1600} height={157} className="mc-header__logo" />
          </Link>
          <nav className="mc-header__nav">
            <Link href="/bisonmediaclub">{tr.home}</Link>
            <Link href="/bisonmediaclub/articles">{tr.articles}</Link>
            {/* Plain <a>: next/link skips the scroll when the URL already ends in #about; the browser doesn't. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/bisonmediaclub#about">{tr.about}</a>
            <LanguageSwitcher locale={locale} />
          </nav>
        </header>
        {children}
        <footer className="mc-footer">
          <Link href="/">{tr.projectOf}</Link>
          <a href="mailto:bear@bisonrecords.co">bear@bisonrecords.co</a>
        </footer>
      </main>
    </div>
  );
}
