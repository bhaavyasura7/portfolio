"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { NavLinks } from "@/components/NavLinks";

interface SiteHeaderProps {
  visible?: boolean;
}

/**
 * Sticky minimal top bar for the portfolio.
 */
export function SiteHeader({ visible = true }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      aria-hidden={!visible}
      className={`site-header sticky top-0 z-30 w-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${visible
        ? "translate-y-0 opacity-100"
        : "pointer-events-none -translate-y-2 opacity-0"
        } ${visible && scrolled ? "is-scrolled bg-[#0a0509]/92" : "bg-transparent"}`}
    >
      <div className="flex w-full items-center justify-between px-4 pt-7 pb-5 sm:px-6 sm:pt-8 sm:pb-6 lg:px-8">
        <Link
          href="/"
          tabIndex={visible ? undefined : -1}
          className="site-header-logo font-display text-[16px] font-semibold tracking-[0.11em] text-zinc-100 uppercase transition-opacity duration-200 hover:opacity-80 sm:text-[17px] lg:text-[18.5px]"
        >
          Bhaavya Sura
        </Link>

        <NavLinks />
      </div>
    </header>
  );
}
