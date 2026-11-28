import { PROFILE_LINKS } from "@/data/profile";

const NAV_ITEMS = [
  { href: "#work", label: "Work", external: false },
  { href: PROFILE_LINKS.githubUrl, label: "GitHub", external: true },
  ...(PROFILE_LINKS.resumeUrl ? [{ href: PROFILE_LINKS.resumeUrl, label: "Resume", external: true }] : []),
];

/**
 * Minimal top-bar links: jump to Work, plus GitHub and (when set) the resume.
 */
export function NavLinks() {
  return (
    <nav
      aria-label="Primary"
      className="flex items-center gap-4 text-[15px] sm:gap-5 sm:text-[15.5px] lg:text-[16.5px]"
    >
      {NAV_ITEMS.map((item, index) => (
        <span key={item.label} className="flex items-center gap-4 sm:gap-5">
          {index > 0 && <span aria-hidden="true" className="h-4 w-[1.5px] rounded-full bg-pink-400/55" />}
          <a
            href={item.href}
            {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="font-medium text-zinc-400 transition-colors duration-150 hover:text-pink-100"
          >
            {item.label}
          </a>
        </span>
      ))}
    </nav>
  );
}
