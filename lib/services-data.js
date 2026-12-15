/* Services page packages. Edit freely:
   - price: null shows "Price on request"; a string like "PKR 25,000" shows "From PKR 25,000".
   - work: brand ids from lib/work-data.js shown as examples (links to the Work page). */
export const WHATSAPP = "923190006224";

export const PACKAGES = [
  {
    id: "logo", name: "Logo starter", for: "New businesses that need a mark to start with.",
    includes: ["A few logo directions to choose from", "Final logo in colour, black and white", "Colour palette and font pairing", "Files for print and web (PNG, SVG, PDF)"],
    work: ["rahvero", "wmz-transport", "case-culture"], price: null,
  },
  {
    id: "identity", name: "Brand identity", for: "Brands that want to look the same everywhere.",
    includes: ["Logo system and variations", "Brand guideline: colour, type, spacing and usage rules", "Business cards, letterheads and collaterals", "Mockups for merch, packaging and signage"],
    work: ["the-arrow", "ntx-construction", "trivor", "bacha-planet"], price: null,
  },
  {
    id: "social", name: "Social media monthly", for: "Businesses that need fresh posts every month.", featured: true,
    includes: ["A monthly content calendar planned with you", "Designed posts and carousels", "Reels and short videos", "Sizes ready for Instagram, Facebook, LinkedIn and TikTok"],
    work: ["four-secure", "cta-world", "go-green-initiative"], price: null,
  },
  {
    id: "video", name: "Reels & video", for: "Brands that want to stop the scroll.",
    includes: ["Short-form reels edited for social", "Motion graphics and logo animation", "AI-generated video concepts", "Captions and subtitles on screen"],
    work: ["ai-video-lab", "jawhar-al-saraya", "wall-street-properties"], price: null,
  },
  {
    id: "launch", name: "Launch pack", for: "Openings, new products and big announcements.",
    includes: ["Teaser and countdown posts", "Launch banners for web and social", "Explainer and comparison carousels", "A launch reel"],
    work: ["find-sayarat", "wall-street-properties"], price: null,
  },
  {
    id: "print", name: "Web & print graphics", for: "Everything that isn't a social post.",
    includes: ["Website banners and imagery", "Brochures, flyers and standees", "Packaging and labels", "Print-ready files"],
    work: ["twcft", "fix-fit", "mango-press"], price: null,
  },
];

export const STEPS = [
  ["Message", "Tell me about your brand and what you need, on WhatsApp or email."],
  ["Quote", "I reply with the scope, price and timeline, so you know everything up front."],
  ["Design", "You see drafts, share feedback and we refine together."],
  ["Delivery", "You get the final files in every format you need, ready to use."],
];
