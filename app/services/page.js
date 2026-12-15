import { WORK } from "../../lib/work-data";
import { BRANDS } from "../../lib/helpers";
import { PACKAGES, STEPS, WHATSAPP } from "../../lib/services-data";
import { Icon, Curtain, Nav, LayerTag, RoundCta, ContactLinks, FooterBottom } from "../../components/Chrome";
import { seo } from "../../lib/seo";
import PageScripts from "../../components/PageScripts";

export const metadata = seo({
  path: "/services.html",
  title: "Services — Ali Raza",
  description: "Logo design, brand identity, monthly social media, reels and video, launch packs, and web and print graphics by Ali Raza, graphic designer in Karachi.",
});

const pad = (n) => String(n).padStart(2, "0");
const wa = (name) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hi Ali, I'm interested in the ${name} package. Can you send me a quote?`)}`;

export default function ServicesPage() {
  return (
    <>
      <Curtain label="Services" />
      <Nav active="services" />

      <main>
        <section className="page-hero">
          <h1 className="page-hero__title"><span className="line-mask"><span className="ph-word">Services</span></span></h1>
          <div className="page-hero__row">
            <p className="page-hero__lede ph-fade">Six ways to work together, from a first logo to a full month of posts and reels. Every package is shaped around your brand, and you get a clear quote before anything starts.</p>
            <LayerTag className="layer-tag ph-fade">Artboard 03 — Services</LayerTag>
          </div>
        </section>

        <section className="section wrap" aria-label="Packages">
          <div className="svc-grid" data-reveal="stagger">
            {PACKAGES.map((p, i) => (
              <article key={p.id} className={`svc${p.featured ? " svc--featured" : ""}`}>
                <span className="svc__corners" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                <div className="svc__top mono">
                  <span>{pad(i + 1)}</span>
                  {p.featured && <span className="svc__badge">Monthly retainer</span>}
                </div>
                <h2 className="svc__name">{p.name}</h2>
                <p className="svc__for">{p.for}</p>
                <ul className="svc__list">
                  {p.includes.map((x) => <li key={x}><Icon id="star" />{x}</li>)}
                </ul>
                <div className="svc__work">
                  <span className="mono muted">Seen in</span>
                  <span>{p.work.map((id) => WORK.find((b) => b.id === id)).filter(Boolean).map((b) => (
                    <a key={b.id} href={`work.html#${b.id}`}>{b.name}</a>
                  ))}</span>
                </div>
                <div className="svc__foot">
                  <span className="svc__price">{p.price ? <>From <b>{p.price}</b></> : "Price on request"}</span>
                  <a className="btn btn--solid" href={wa(p.name)} target="_blank" rel="noopener" data-magnetic="0.2">Get a quote <Icon id="wa" /></a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section wrap" aria-label="How it works">
          <div className="section-head">
            <h2 className="h2" data-reveal="lines"><span className="line-mask"><span>How it</span></span><span className="line-mask"><span className="serif">works</span></span></h2>
            <LayerTag>Layer 01 — Process</LayerTag>
          </div>
          <ol className="svc-steps" data-reveal="stagger">
            {STEPS.map(([t, d], i) => (
              <li key={t}><span className="mono accent">{pad(i + 1)}</span><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ol>
          <p className="svc-note" data-reveal="fade">Not sure which one fits? <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hi Ali, I'm not sure which package I need. Can we talk?")}`} target="_blank" rel="noopener">Message me</a> and we’ll figure it out together.</p>
        </section>
      </main>

      <footer className="footer" style={{ paddingTop: "clamp(40px,6vw,80px)" }}>
        <div className="footer__cta">
          <h2 className="footer__big" data-reveal="lines"><span className="line-mask"><span>Ready to</span></span><span className="line-mask"><span><span className="serif">start?</span></span></span></h2>
          <div className="footer__row">
            <ContactLinks />
            <RoundCta href="contact.html" label="Contact" ring={`${BRANDS} BRANDS ✦ START A PROJECT ✦ ${BRANDS} BRANDS ✦ START A PROJECT ✦ `}>Say<br />hello →</RoundCta>
          </div>
        </div>
        <FooterBottom><a href="work.html">Work ↗</a></FooterBottom>
      </footer>

      <PageScripts page="services" />
    </>
  );
}
