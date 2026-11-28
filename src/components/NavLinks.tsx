"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/blog", label: "Blog" },
  { href: "/resume", label: "Resume" },
] as const;

/**
 * Minimal top-bar links to the Blog and Resume pages.
 */
export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="flex items-center gap-4 text-[15px] sm:gap-5 sm:text-[15.5px] lg:text-[16.5px]"
    >
      {NAV_ITEMS.map((item, index) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <span key={item.label} className="flex items-center gap-4 sm:gap-5">
            {index > 0 && <span aria-hidden="true" className="h-4 w-[1.5px] rounded-full bg-pink-400/55" />}
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`font-medium transition-colors duration-150 ${
                isActive ? "text-zinc-50" : "text-zinc-400 hover:text-pink-100"
              }`}
            >
              {item.label}
            </Link>
          </span>
        );
      })}
    </nav>
  );
}
