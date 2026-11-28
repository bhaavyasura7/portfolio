import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { NoirCursorField } from "@/components/NoirCursorField";
import { SilkAsciiBackdrop } from "@/components/SilkAsciiBackdrop";
import { PROFILE_LINKS, WORK_PROJECTS } from "@/data/profile";
import { SITE } from "@/lib/site";
import "./globals.css";

/** Body and display: clean, tight neo-grotesk. */
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

/** Small labels, numbers and code. */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Editorial italic accents. */
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE.title,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  keywords: [...SITE.keywords],
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: SITE.locale,
    firstName: "Bhaavya",
    lastName: "Sura",
    username: "bhaavyasura7",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: { email: false, address: false, telephone: false },
  // Set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION in Vercel to the token from Google Search Console
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export const viewport: Viewport = {
  themeColor: SITE.themeColor,
  colorScheme: "dark",
};

/** Structured data so search engines know who the site is about and what she has built. */
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": `${SITE.url}/#profilepage`,
      url: SITE.url,
      name: SITE.title,
      description: SITE.description,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE.url}/#website` },
      mainEntity: { "@id": `${SITE.url}/#person` },
      primaryImageOfPage: `${SITE.url}/opengraph-image`,
      hasPart: { "@id": `${SITE.url}/#projects` },
    },
    {
      "@type": "Person",
      "@id": `${SITE.url}/#person`,
      name: SITE.name,
      givenName: "Bhaavya",
      familyName: "Sura",
      alternateName: "bhaavyasura7",
      url: SITE.url,
      image: `${SITE.url}/avatar.png`,
      jobTitle: "Full Stack Developer",
      description: SITE.description,
      ...(PROFILE_LINKS.email ? { email: `mailto:${PROFILE_LINKS.email}` } : {}),
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "SRM University-AP",
        address: { "@type": "PostalAddress", addressLocality: "Amaravati", addressRegion: "Andhra Pradesh", addressCountry: "IN" },
      },
      hasOccupation: {
        "@type": "Occupation",
        name: "Machine Learning Intern",
        occupationLocation: { "@type": "Country", name: "India" },
        skills: "Machine learning, Python",
      },
      affiliation: { "@type": "Organization", name: "HCLTech", url: "https://www.hcltech.com" },
      knowsAbout: [
        "Full stack development",
        "Machine learning",
        "Computer vision",
        "WebRTC",
        "DevOps",
        "Docker",
        "React",
        "Node.js",
        "Go",
        "Python",
        "Distributed systems",
        "End-to-end encryption",
      ],
      sameAs: [...SITE.sameAs],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      description: SITE.description,
      inLanguage: "en",
      author: { "@id": `${SITE.url}/#person` },
      publisher: { "@id": `${SITE.url}/#person` },
    },
    {
      "@type": "ItemList",
      "@id": `${SITE.url}/#projects`,
      name: `Projects by ${SITE.name}`,
      itemListElement: WORK_PROJECTS.map((project, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "SoftwareSourceCode",
          name: project.name,
          description: project.blurb,
          ...(project.url ? { codeRepository: project.url, url: project.url } : {}),
          ...(project.image ? { image: `${SITE.url}${project.image.src}` } : {}),
          programmingLanguage: project.stack[0],
          keywords: project.stack.join(", "),
          author: { "@id": `${SITE.url}/#person` },
        },
      })),
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="relative flex min-h-dvh flex-col overflow-x-clip bg-[#0a0509] font-sans text-slate-100">
        <script
          type="application/ld+json"
          // Escape "<" so the JSON can never close the script tag early
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
        />
        {/* Procedural binary ASCII silk backdrop */}
        <SilkAsciiBackdrop />

        {/* Subtle studio ambient pointer light */}
        <NoirCursorField />

        <div className="relative z-10 flex flex-1 flex-col">{children}</div>
      </body>
    </html>
  );
}
