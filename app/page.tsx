"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Script from "next/script";
import siteConfig from "../site.config.json";

const CONTACT = siteConfig.contact;

type FormState = "idle" | "submitting" | "success" | "error";

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: {
        sitekey: string;
        action: string;
        theme: "light";
        size: "flexible";
        callback: (token: string) => void;
        "expired-callback": () => void;
        "error-callback": () => void;
      }) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

const navItems = [
  ["About", "#about"],
  ["Services", "#services"],
  ["Projects", "#projects"],
  ["Safety", "#safety"],
  ["Contact", "#contact"],
];

const services = [
  {
    id: "01", mark: "E", title: "Electrical Works",
    description: "End-to-end utility and electrical execution for distribution networks, facilities and field operations.",
    items: ["Metering projects", "PMT installations", "LT & HT poles", "Cable works & maintenance"],
  },
  {
    id: "02", mark: "M", title: "Mechanical Works",
    description: "Reliable installation, maintenance and mechanical support delivered by disciplined site teams.",
    items: ["Equipment installation", "Preventive maintenance", "Site fabrication support", "Testing & rectification"],
  },
  {
    id: "03", mark: "C", title: "Civil Works",
    description: "Civil infrastructure that supports utility networks, industrial sites and complete project delivery.",
    items: ["Equipment foundations", "Trenching & ducting", "Pole and PMT bases", "Restoration works"],
  },
  {
    id: "04", mark: "S", title: "Solar Solutions",
    description: "Practical solar systems for commercial, industrial and residential energy requirements.",
    items: ["System installation", "Testing & commissioning", "Preventive maintenance", "Performance inspection"],
  },
];

const projectTypes = [
  "All types of meter projects", "E&C project execution", "PMT installation and replacement",
  "LT and HT pole installation", "Overhead and underground cabling", "Distribution network maintenance",
  "Multi-region field operations", "Testing and commissioning support",
];

const projects = [
  {
    category: "Electrical infrastructure", title: "Utility network expansion",
    description: "Pole, transformer and cable work supporting dependable power distribution.",
    image: "/images/project-electrical.png",
    alt: "Electrical distribution infrastructure with poles and transformer equipment",
  },
  {
    category: "Solar energy", title: "Rooftop solar installation",
    description: "Structured installation, testing and maintenance for long-term system performance.",
    image: "/images/project-solar.png",
    alt: "Technicians inspecting a commercial rooftop solar installation",
  },
  {
    category: "Civil & mechanical", title: "Site infrastructure works",
    description: "Coordinated foundations, trenching and mechanical support for utility assets.",
    image: "/images/project-civil-mechanical.png",
    alt: "Organized civil and mechanical engineering worksite",
  },
];

const processSteps = [
  ["01", "Understand", "We review the site, scope, constraints and required outcome."],
  ["02", "Plan", "Our team aligns resources, safety controls and execution sequencing."],
  ["03", "Execute", "Qualified field teams deliver with active supervision and coordination."],
  ["04", "Handover", "Work is inspected, documented and handed over with clear close-out."],
];

function Brand() {
  return (
    <span className="brand__inner">
      <Image src="/images/al-rayyan-logo.jpg" alt="" width={66} height={66} priority />
      <span className="brand__text"><b>Al-Rayyan Engineering</b><small>Private Limited</small></span>
    </span>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [formStatus, setFormStatus] = useState("");
  const [formState, setFormState] = useState<FormState>("idle");
  const [formStartedAt, setFormStartedAt] = useState(() => Date.now());
  const [turnstileSiteKey, setTurnstileSiteKey] = useState("");
  const [turnstileScriptReady, setTurnstileScriptReady] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  useEffect(() => {
    let active = true;
    fetch("/api/contact/config", { headers: { Accept: "application/json" } })
      .then(async (response) => {
        if (!response.ok) throw new Error("Contact form configuration unavailable");
        return response.json() as Promise<{ siteKey?: string }>;
      })
      .then((configuration) => {
        if (active && configuration.siteKey) setTurnstileSiteKey(configuration.siteKey);
      })
      .catch(() => {
        if (active) {
          setFormState("error");
          setFormStatus("The secure form could not load. Please call or email us directly.");
        }
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (
      !turnstileScriptReady ||
      !turnstileSiteKey ||
      !window.turnstile ||
      !turnstileContainerRef.current ||
      turnstileWidgetIdRef.current
    ) return;

    turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
      sitekey: turnstileSiteKey,
      action: "contact",
      theme: "light",
      size: "flexible",
      callback: (token) => {
        setTurnstileToken(token);
        setFormStatus("");
        setFormState("idle");
      },
      "expired-callback": () => {
        setTurnstileToken("");
        setFormState("error");
        setFormStatus("Verification expired. Please complete it again.");
      },
      "error-callback": () => {
        setTurnstileToken("");
        setFormState("error");
        setFormStatus("Verification could not load. Please try again.");
      },
    });
  }, [turnstileScriptReady, turnstileSiteKey]);

  function resetTurnstile() {
    setTurnstileToken("");
    if (window.turnstile && turnstileWidgetIdRef.current) {
      window.turnstile.reset(turnstileWidgetIdRef.current);
    }
  }

  async function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    if (!turnstileToken) {
      setFormState("error");
      setFormStatus("Please complete the security verification first.");
      return;
    }

    setFormState("submitting");
    setFormStatus("Sending your enquiry securely…");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          phone: data.get("phone"),
          email: data.get("email"),
          service: data.get("service"),
          message: data.get("message"),
          company: data.get("company"),
          startedAt: formStartedAt,
          turnstileToken,
        }),
      });
      const result = await response.json() as { ok?: boolean; message?: string };
      if (!response.ok || !result.ok) throw new Error(result.message || "The message could not be sent.");

      form.reset();
      setFormStartedAt(Date.now());
      setFormState("success");
      setFormStatus(result.message || "Thank you. Your enquiry has been sent successfully.");
      resetTurnstile();
    } catch (error) {
      setFormState("error");
      setFormStatus(error instanceof Error ? error.message : "The message could not be sent. Please try again.");
      resetTurnstile();
    }
  }

  return (
    <main id="top">
      <header className={`site-header ${scrolled ? "site-header--scrolled" : ""}`}>
        <a className="brand" href="#top" aria-label="Al-Rayyan Engineering home" onClick={() => setMenuOpen(false)}><Brand /></a>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
        <nav className={`main-nav ${menuOpen ? "main-nav--open" : ""}`} aria-label="Primary navigation">
          <a href="#top" onClick={() => setMenuOpen(false)}>Home</a>
          {navItems.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
          <a className="nav-cta" href="#contact" onClick={() => setMenuOpen(false)}>Request a quote</a>
        </nav>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__copy">
          <p className="eyebrow"><span /> Karachi, Pakistan</p>
          <h1 id="hero-title">Engineering Karachi&apos;s progress.</h1>
          <p className="hero__lead">Electrical, mechanical, civil and solar solutions delivered with precision—from utility networks to complete installations.</p>
          <div className="hero__actions">
            <a className="button button--primary" href="#projects">Explore our work <span className="arrow">→</span></a>
            <a className="button button--secondary" href="#contact">Request a quote</a>
          </div>
        </div>
        <div className="hero__visual" aria-label="Electrical utility field work in Karachi">
          <div className="hero__sun" /><div className="hero__grey-arc" />
          <div className="hero__frame hero__frame--one" /><div className="hero__frame hero__frame--two" />
          <div className="hero__image-mask"><Image src="/images/hero-utility.png" alt="Electrical utility crew working safely on transformer infrastructure" fill priority sizes="(max-width: 860px) 90vw, 55vw" /></div>
          <p className="hero__discipline">Utility · Civil · Mechanical · Solar</p>
        </div>
      </section>

      <section className="trust-strip" aria-label="Company strengths">
        {["K-Electric project experience", "Multi-discipline teams", "Safety-led delivery"].map((text, index) => (
          <article key={text}><span className="trust-mark"><i /><i /></span><b>0{index + 1}</b><p>{text}</p></article>
        ))}
      </section>

      <section className="about section" id="about">
        <div className="section-heading"><p className="eyebrow"><span /> Who we are</p><h2>A field-ready engineering partner for Karachi.</h2></div>
        <div className="about__body">
          <p className="about__lead">Al-Rayyan Engineering Private Limited delivers coordinated electrical, mechanical, civil and solar works for utility, commercial and industrial requirements.</p>
          <div className="about__copy"><p>Our experience includes multiple K-Electric assignments across metering, E&amp;C, PMT, pole, cabling and maintenance scopes in different regions of Karachi.</p><p>We bring disciplines together under one accountable team—from site understanding and planning through execution, inspection and handover.</p></div>
          <div className="about__facts"><div><strong>04</strong><span>Core engineering disciplines</span></div><div><strong>01</strong><span>Coordinated delivery team</span></div><div><strong>Karachi</strong><span>Primary service region</span></div></div>
        </div>
      </section>

      <section className="services section" id="services">
        <div className="section-heading section-heading--row"><div><p className="eyebrow eyebrow--light"><span /> What we do</p><h2>One team. Four disciplines.</h2></div><p>Practical engineering capability for projects that demand field coordination, safe execution and dependable completion.</p></div>
        <div className="service-grid">
          {services.map((service) => <article className="service-card" key={service.title}><div className="service-card__top"><span>{service.mark}</span><b>{service.id}</b></div><h3>{service.title}</h3><p>{service.description}</p><ul>{service.items.map((item) => <li key={item}><i>✓</i>{item}</li>)}</ul></article>)}
        </div>
      </section>

      <section className="experience section">
        <div className="experience__intro"><p className="eyebrow"><span /> Utility-sector experience</p><h2>Proven across essential K-Electric project scopes.</h2><p>Experience supporting power distribution work across multiple regions, site conditions and execution requirements in Karachi.</p><a className="text-link" href="#contact">Discuss your project <span>→</span></a></div>
        <div className="experience__list">{projectTypes.map((type, index) => <div key={type}><span>{String(index + 1).padStart(2, "0")}</span><p>{type}</p><b>↗</b></div>)}</div>
      </section>

      <section className="projects section" id="projects">
        <div className="section-heading section-heading--row"><div><p className="eyebrow"><span /> Selected capabilities</p><h2>Work built for the real world.</h2></div><p>Representative project imagery is used below and can be replaced with your own completed-site photographs at any time.</p></div>
        <div className="project-grid">
          {projects.map((project, index) => <article className={`project-card project-card--${index + 1}`} key={project.title}><div className="project-card__image"><Image src={project.image} alt={project.alt} fill sizes="(max-width: 860px) 100vw, 50vw" /><span>Representative imagery</span></div><div className="project-card__content"><p>{project.category}</p><h3>{project.title}</h3><span>{project.description}</span></div></article>)}
        </div>
      </section>

      <section className="process section">
        <div className="section-heading"><p className="eyebrow"><span /> How we work</p><h2>Clear from first visit to final handover.</h2></div>
        <div className="process-grid">{processSteps.map(([number, title, text]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>

      <section className="safety" id="safety">
        <div className="safety__visual"><Image src="/images/project-electrical.png" alt="Electrical engineering work performed with organized site controls" fill sizes="(max-width: 860px) 100vw, 50vw" /></div>
        <div className="safety__content"><p className="eyebrow eyebrow--light"><span /> Safety & quality</p><h2>Good engineering starts with disciplined execution.</h2><p>Every project is approached with site awareness, clear supervision and a focus on protecting people, assets and the surrounding public.</p><ul><li><i>✓</i><span><b>Planned site controls</b>Scope, access and hazards are reviewed before work begins.</span></li><li><i>✓</i><span><b>Qualified field coordination</b>Teams work to defined responsibilities and execution sequences.</span></li><li><i>✓</i><span><b>Inspection-led handover</b>Completed work is checked and closed out clearly.</span></li></ul></div>
      </section>

      <section className="contact section" id="contact">
        <div className="contact__details"><p className="eyebrow"><span /> Start a conversation</p><h2>Tell us what needs to be built, installed or maintained.</h2><p>Share your requirements and our team will follow up to understand the scope and next steps.</p><div className="contact-methods"><a href={`tel:${CONTACT.phoneHref}`}><span>☎</span><small>Call us</small><b>{CONTACT.phoneLabel}</b></a><a href={`mailto:${CONTACT.email}`}><span>✉</span><small>Email us</small><b>{CONTACT.email}</b></a><div><span>⌖</span><small>Service area</small><b>{CONTACT.address}</b></div></div><a className="whatsapp-link" href={CONTACT.whatsappHref} target="_blank" rel="noreferrer">Chat with us on WhatsApp <b>↗</b></a></div>
        <form className="contact-form" onSubmit={handleContactSubmit} aria-busy={formState === "submitting"}>
          <div className="field-row"><label>Full name<input name="name" type="text" autoComplete="name" placeholder="Your name" minLength={2} maxLength={120} required /></label><label>Phone number<input name="phone" type="tel" autoComplete="tel" placeholder="+92" minLength={7} maxLength={40} required /></label></div>
          <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@company.com" maxLength={254} required /></label>
          <label>Service needed<select name="service" defaultValue="" required><option value="" disabled>Select a service</option><option>Electrical works</option><option>Mechanical works</option><option>Civil works</option><option>Solar solutions</option><option>General enquiry</option></select></label>
          <label>Project details<textarea name="message" rows={5} placeholder="Tell us about the location, work required and desired timeline." minLength={20} maxLength={3000} required /></label>
          <label className="website-field" aria-hidden="true">Company website<input name="company" type="text" tabIndex={-1} autoComplete="off" /></label>
          <input name="startedAt" type="hidden" value={formStartedAt} readOnly />
          <div className="turnstile-row">
            <div ref={turnstileContainerRef} />
            {!turnstileSiteKey && <small>Loading secure verification…</small>}
          </div>
          <button className="button button--primary" type="submit" disabled={formState === "submitting" || !turnstileToken}>{formState === "submitting" ? "Sending…" : "Send enquiry"} <span className="arrow">→</span></button>
          <p className={`form-note form-note--${formState}`} aria-live="polite">{formStatus || "Your enquiry is sent securely to our team."}</p>
        </form>
      </section>

      <Script
        id="cloudflare-turnstile"
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => setTurnstileScriptReady(true)}
        onReady={() => setTurnstileScriptReady(true)}
        onError={() => {
          setFormState("error");
          setFormStatus("Security verification could not load. Please call or email us directly.");
        }}
      />

      <footer><div className="footer__main"><a className="brand brand--footer" href="#top" aria-label="Back to top"><Brand /></a><p>Electrical · Mechanical · Civil · Solar</p><nav aria-label="Footer navigation">{navItems.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</nav></div><div className="footer__bottom"><p>© {new Date().getFullYear()} Al-Rayyan Engineering Private Limited. All rights reserved.</p><a href="#top">Back to top ↑</a></div></footer>
      <a className="floating-whatsapp" href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" aria-label="Contact Al-Rayyan Engineering on WhatsApp">WA</a>
    </main>
  );
}
