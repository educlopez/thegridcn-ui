import type { Metadata } from "next";
import { componentSections, standardComponents } from "@/lib/component-data";
import { SITE_ORIGIN } from "@/lib/site";

export const metadata: Metadata = {
  alternates: {
    canonical: "https://thegridcn.com/components",
  },
  description:
    "Browse 55+ Tron-inspired UI components for shadcn/ui. Data cards, HUD elements, 3D grids, and radar displays.",
  openGraph: {
    description:
      "Browse 55+ Tron-inspired UI components for shadcn/ui. Data cards, HUD elements, 3D grids, radar displays, and more.",
    images: [{ height: 630, url: "/api/og/tron", width: 1200 }],
    siteName: "The Gridcn",
    title: "Components | The Gridcn",
    type: "website",
    url: "https://thegridcn.com/components",
  },
  title: "Components | The Gridcn",
  twitter: {
    card: "summary_large_image",
    description:
      "Browse 55+ Tron-inspired UI components for shadcn/ui. Data cards, HUD elements, 3D grids, radar displays, and more.",
    images: ["/api/og/tron"],
    title: "Components | The Gridcn",
  },
};

export default function ComponentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const url = `${SITE_ORIGIN}/components`;
  const components = [
    ...(componentSections["tron-movie"]?.items ?? []),
    ...standardComponents,
  ];
  const catalog = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: components.map((component, index) => ({
      "@type": "ListItem",
      name: component.title,
      position: index + 1,
      url: `${url}#${encodeURIComponent(component.id)}`,
    })),
    name: "The Gridcn component catalog",
    numberOfItems: components.length,
    url,
  };

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(catalog).replace(/</g, "\\u003c"),
        }}
        type="application/ld+json"
      />
      {children}
    </>
  );
}
