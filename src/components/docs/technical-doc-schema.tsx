import { SITE_ORIGIN } from "@/lib/site";

export function TechnicalDocSchema({
  description,
  path,
  title,
}: {
  description: string;
  path: "/docs/api" | "/docs/install";
  title: string;
}) {
  const url = `${SITE_ORIGIN}${path}`;
  const data = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    description,
    headline: title,
    inLanguage: "en",
    mainEntityOfPage: { "@id": url, "@type": "WebPage" },
    url,
  };

  return (
    <script
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
      type="application/ld+json"
    />
  );
}
