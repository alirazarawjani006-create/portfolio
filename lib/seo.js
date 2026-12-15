/* Link previews (WhatsApp, LinkedIn, X…) and search details, shared by every page. */
export const SITE = "https://alirazarawjani006-create.github.io/portfolio";
const OG = { url: `${SITE}/og.png`, width: 1200, height: 630, alt: "Ali Raza, Graphic Designer, Karachi" };

export function seo({ title, description, path = "/" }) {
  const url = SITE + path;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: "Ali Raza", locale: "en_US", title, description, url, images: [OG] },
    twitter: { card: "summary_large_image", title, description, images: [OG.url] },
  };
}

// Tells Google who the site belongs to (schema.org Person).
export const PERSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Ali Raza",
  jobTitle: "Graphic Designer",
  description: "Graphic designer, digital marketer and video editor: brand identity, social media, web graphics and reels.",
  url: `${SITE}/`,
  image: OG.url,
  email: "mailto:alirazarawjani006@gmail.com",
  telephone: "+923190006224",
  address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
  knowsAbout: ["Graphic design", "Brand identity", "Social media design", "Video editing", "Digital marketing"],
};
