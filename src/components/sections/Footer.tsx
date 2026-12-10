import { Link } from "@heroui/react";
import { MapPin, MessageCircle, Motorbike, Phone } from "lucide-react";
import RoadTexture from "@/components/RoadTexture";
import { site as defaultSite, type Site } from "@/config/site";
import { childDoc, tinaFieldAttr } from "@/lib/tina-field-attr";
import type { TinaDocs } from "@/components/Landing";
import defaultCopy from "../../../content/site/footer.json";

export default function Footer({
  copy = defaultCopy,
  site = defaultSite,
  tinaDocs,
}: { copy?: typeof defaultCopy; site?: Site; tinaDocs?: TinaDocs } = {}) {
  const doc = tinaDocs?.footer;
  const settings = tinaDocs?.settings;
  const labels = childDoc(settings, "labels");
  const phone = childDoc(settings, "phone");
  const location = childDoc(settings, "location");
  const footerLinks = [
    { label: site.labels.howItWorks, href: site.links.howItWorks, field: "howItWorks" },
    { label: site.labels.fares, href: site.links.fares, field: "fares" },
    { label: site.labels.coverage, href: site.links.coverage, field: "coverage" },
    { label: site.labels.safety, href: site.links.safety, field: "safety" },
    { label: site.labels.faq, href: site.links.faq, field: "faq" },
    { label: site.labels.book, href: site.links.book, field: "book" },
  ];

  return (
    <footer className="site-footer luxe-dark relative isolate bg-footer-ink text-dark-ink">
      <RoadTexture crop="footer" />
      <div className="section-shell relative">
        <div className="grid gap-10 md:grid-cols-[1.3fr_0.7fr_1fr]">
          <div>
            <a
              href={site.links.main}
              className="inline-flex min-h-11 items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-footer-ink"
            >
              <span className="flex size-9 items-center justify-center rounded-medium bg-primary text-primary-foreground ">
                <Motorbike className="size-5" aria-hidden="true" />
              </span>
              <span data-tina-field={tinaFieldAttr(settings, "name")} className="text-[15px] font-semibold tracking-tight">
                {site.name}
              </span>
            </a>
            <p data-tina-field={tinaFieldAttr(doc, "descriptionTemplate")} className="luxe-body mt-4 max-w-xs text-dark-muted">
              {copy.descriptionTemplate.replaceAll("{tagline}", () => site.tagline)}
            </p>
            <p data-tina-field={tinaFieldAttr(location, "label")} className="mt-4 flex items-center gap-2 text-base text-dark-muted">
              <MapPin className="size-4" aria-hidden="true" />
              {site.location.label}
            </p>
          </div>

          <nav aria-label={copy.navigationLabel} data-tina-field={tinaFieldAttr(doc, "navigationLabel")}>
            <h2 data-tina-field={tinaFieldAttr(doc, "exploreHeading")} className="text-base font-semibold">{copy.exploreHeading}</h2>
            <ul className="mt-3 grid">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    data-tina-field={tinaFieldAttr(labels, link.field)}
                    className="inline-flex min-h-11 min-w-11 items-center rounded-sm text-base text-dark-muted hover:text-dark-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-footer-ink"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 data-tina-field={tinaFieldAttr(doc, "contactHeading")} className="text-base font-semibold">{copy.contactHeading}</h2>
            <ul className="mt-3 grid">
              <li>
                <Link
                  href={site.phone.call}
                  className="inline-flex min-h-11 items-center gap-2 text-base text-dark-muted no-underline hover:text-dark-ink hover:no-underline"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  <span data-tina-field={tinaFieldAttr(phone, "tel")}>{site.phone.display}</span>
                </Link>
              </li>
              <li>
                <Link
                  href={site.phone.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 text-base text-dark-muted no-underline hover:text-dark-ink hover:no-underline"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  <span data-tina-field={tinaFieldAttr(labels, "whatsapp")}>{site.labels.whatsapp}</span>
                </Link>
              </li>
            </ul>


          </div>
        </div>

        <div className="mt-10 border-t border-dark-line pt-6 text-[15px] text-dark-muted">
          <p data-tina-field={tinaFieldAttr(doc, "copyrightTemplate")}>
            {copy.copyrightTemplate.replaceAll("{siteName}", () => site.name)}
          </p>
        </div>
      </div>
    </footer>
  );
}
