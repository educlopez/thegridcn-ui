import { SITE_ORIGIN } from "@/lib/site";

export function TechnicalDocSchema({
  dateModified,
  description,
  path,
  title,
}: {
  dateModified: string;
  description: string;
  path: "/contributing" | "/docs/api" | "/docs/install";
  title: string;
}) {
  const url = `${SITE_ORIGIN}${path}`;
  const data = {
    "@context": "https://schema.org",
    "@type": ["Article", "TechArticle"],
    dateModified,
    description,
    headline: title,
    inLanguage: "en",
    mainEntityOfPage: { "@id": url, "@type": "WebPage" },
    url,
  };

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data).replace(/</g, "\\u003c"),
        }}
        type="application/ld+json"
      />
      <p className="mb-4 text-muted-foreground text-xs">
        Documentation updated{" "}
        <time dateTime={dateModified}>{dateModified}</time>
      </p>
    </>
  );
}
