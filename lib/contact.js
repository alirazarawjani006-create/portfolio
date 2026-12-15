/* Contact page: intro + form with validation, sent by email (mailto) or WhatsApp */
import { gsap } from "gsap";

export function initContact(AR) {
  const { $, $$, reduce } = AR;
  const hasGsap = true;
  const EMAIL = "alirazarawjani006@gmail.com";
  const WHATSAPP = "923190006224";

  if (hasGsap && !reduce) {
    gsap.set(".ct-line", { yPercent: 110 });
    gsap.set(".ct-fade", { opacity: 0, y: 20 });
  }
  AR.onReady(() => {
    if (!hasGsap || reduce) return;
    gsap.timeline()
      .to(".ct-fade", { opacity: 1, y: 0, duration: 0.8, ease: "expo.out" })
      .to(".ct-line", { yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.12 }, 0.1);
  });

  // Copy buttons sit inside channel links — don't follow the link when copying.
  $$(".channel [data-copy]").forEach((b) => b.addEventListener("click", (e) => e.stopPropagation()));

  const form = $("#contact-form");
  const fields = {
    name: { el: $("#f-name"), ok: (v) => v.trim().length > 1 },
    email: { el: $("#f-email"), ok: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
    message: { el: $("#f-msg"), ok: (v) => v.trim().length > 4 },
  };
  Object.values(fields).forEach((f) => f.el.addEventListener("input", () => {
    if (f.el.parentElement.classList.contains("is-error") && f.ok(f.el.value)) f.el.parentElement.classList.remove("is-error");
  }));

  // Checks the required fields; returns the filled-in message, or null after flagging errors.
  function collect() {
    let first = null;
    Object.values(fields).forEach((f) => {
      const bad = !f.ok(f.el.value);
      f.el.parentElement.classList.toggle("is-error", bad);
      if (bad && !first) first = f.el;
    });
    if (first) {
      first.focus();
      if (hasGsap && !reduce) gsap.fromTo(form, { x: -8 }, { x: 0, duration: 0.6, ease: "elastic.out(1, 0.3)" });
      return null;
    }
    return {
      name: fields.name.el.value.trim(),
      email: fields.email.el.value.trim(),
      company: $("#f-company").value.trim(),
      needs: $$('input[name="need"]:checked', form).map((c) => c.value),
      message: fields.message.el.value.trim(),
    };
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = collect();
    if (!d) return;
    const subject = `Project enquiry from ${d.name}${d.company ? " — " + d.company : ""}`;
    const body = [
      `Hi Ali,`, ``, d.message, ``,
      d.needs.length ? `Looking for: ${d.needs.join(", ")}` : null,
      `Name: ${d.name}`, `Email: ${d.email}`, d.company ? `Brand / company: ${d.company}` : null,
    ].filter((l) => l !== null).join("\n");
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    AR.toast("Opening your email app…");
  });

  // Same form, sent as a WhatsApp message instead (opens the app, or WhatsApp Web on desktop).
  $("#send-wa").addEventListener("click", () => {
    const d = collect();
    if (!d) return;
    const text = [
      `Hi Ali, I'm ${d.name}${d.company ? ` from ${d.company}` : ""}.`, ``, d.message, ``,
      d.needs.length ? `Looking for: ${d.needs.join(", ")}` : null,
      `Email: ${d.email}`,
    ].filter((l) => l !== null).join("\n");
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    AR.toast("Opening WhatsApp…");
  });
}
