import { SITE_URL } from "../site.config.mjs";
import {
  content,
  locales,
  pagePath,
  REPO,
  WLSHARE_REPO,
  type Locale,
  type Page,
} from "./content";
import { wlshareText } from "./wlshare/text";

const SITE_NAME = "zDesk";
const MIT = "https://opensource.org/licenses/MIT";

// OpenGraph names a locale with an underscore.
const OG_LOCALE: Record<Locale, string> = {
  en: "en_US",
  "zh-CN": "zh_CN",
  "zh-TW": "zh_TW",
};

// The page's own title, before the site's name, and its description.
function titleAndDescription(locale: Locale, page: Page): [string, string] {
  const c = content[locale];
  switch (page) {
    case "home":
      return [c.homeTitle, c.description];
    case "demo":
      return [c.demoTitle, c.demoDescription];
    case "guides":
      return [c.guidesTitle, c.guidesDescription];
    case "zdesk-guide":
      return [c.guides.zdesk.title, c.guides.zdesk.description];
    case "wlshare-guide":
      return [c.guides.wlshare.title, c.guides.wlshare.description];
    case "wlshare":
      return [wlshareText[locale].title, wlshareText[locale].description];
  }
}

// What each page is about: zDesk, wlshare or both.
const ABOUT: Record<Page, ("zdesk" | "wlshare")[]> = {
  home: ["zdesk"],
  demo: ["zdesk"],
  guides: ["zdesk", "wlshare"],
  "zdesk-guide": ["zdesk"],
  "wlshare-guide": ["wlshare"],
  wlshare: ["wlshare"],
};

// The structured data search engines and AI assistants read: the site, the page, and the
// software it is about, described in the page's own language.
function structuredData(
  locale: Locale,
  page: Page,
  title: string,
  description: string,
) {
  const self = `${SITE_URL}${pagePath(locale, page)}`;
  const website = `${SITE_URL}/#website`;
  const software = {
    zdesk: {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#zdesk`,
      name: "zDesk",
      description: content[locale].description,
      url: `${SITE_URL}${pagePath(locale, "home")}`,
      applicationCategory: "UtilitiesApplication",
      license: MIT,
      sameAs: REPO,
    },
    wlshare: {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/wlshare#wlshare`,
      name: "wlshare",
      description: wlshareText[locale].description,
      url: `${SITE_URL}${pagePath(locale, "wlshare")}`,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Linux",
      license: MIT,
      sameAs: WLSHARE_REPO,
    },
  };
  const about = ABOUT[page].map((s) => software[s]);
  const isGuide = page === "zdesk-guide" || page === "wlshare-guide";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": website,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        inLanguage: locales.map((l) => l.id),
      },
      {
        "@type": isGuide ? "TechArticle" : "WebPage",
        "@id": self,
        url: self,
        ...(isGuide ? { headline: title } : { name: title }),
        description,
        inLanguage: locale,
        isPartOf: { "@id": website },
        about: about.map((s) => ({ "@id": s["@id"] })),
      },
      ...about,
    ],
  };
}

// Each page names itself as canonical and lists its every locale as an alternate, English
// standing for any other language.
export function pageMeta(locale: Locale, page: Page) {
  const [own, description] = titleAndDescription(locale, page);
  const title =
    page === "home" ? `${SITE_NAME} · ${own}` : `${own} · ${SITE_NAME}`;
  const self = `${SITE_URL}${pagePath(locale, page)}`;
  return [
    { title },
    { name: "description", content: description },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: self },
    { property: "og:locale", content: OG_LOCALE[locale] },
    ...locales
      .filter((l) => l.id !== locale)
      .map((l) => ({
        property: "og:locale:alternate",
        content: OG_LOCALE[l.id],
      })),
    { tagName: "link", rel: "canonical", href: self },
    ...locales.map((l) => ({
      tagName: "link",
      rel: "alternate",
      hrefLang: l.id,
      href: `${SITE_URL}${pagePath(l.id, page)}`,
    })),
    {
      tagName: "link",
      rel: "alternate",
      hrefLang: "x-default",
      href: `${SITE_URL}${pagePath("en", page)}`,
    },
    { "script:ld+json": structuredData(locale, page, own, description) },
  ];
}
