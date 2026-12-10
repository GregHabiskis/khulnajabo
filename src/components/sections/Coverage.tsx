import { MapPin, Phone } from "lucide-react";
import { sectionId, site as defaultSite, type Site } from "@/config/site";
import { childDoc, tinaFieldAttr } from "@/lib/tina-field-attr";
import type { TinaDocs } from "@/components/Landing";
import defaultCopy from "../../../content/site/coverage.json";

export default function Coverage({ copy = defaultCopy, site = defaultSite, tinaDocs }: { copy?: typeof defaultCopy; site?: Site; tinaDocs?: TinaDocs } = {}) {
  const doc = tinaDocs?.coverage;
  const settings = tinaDocs?.settings;
  const phone = childDoc(settings, "phone");
  return (
    <section id={sectionId(site.links.coverage)} aria-labelledby="coverage-title" className="bg-paper text-light-ink">
      <div className="section-shell">
        <div>
          <h2 id="coverage-title" data-tina-field={tinaFieldAttr(doc, "heading")} className="luxe-heading">{copy.heading}</h2>
          <p data-tina-field={tinaFieldAttr(doc, "unlistedHeading")} className="luxe-body mt-5 text-light-muted">{copy.unlistedHeading}{" "}
            <a href={site.phone.call} className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline underline-offset-4"><Phone className="size-4" aria-hidden="true" /><span data-tina-field={tinaFieldAttr(phone, "tel")}>{site.phone.display}</span></a>
          </p>
        </div>
        <div className="mt-10">
          <ul className="grid grid-flow-row grid-cols-2 gap-x-5 lg:grid-flow-col lg:grid-cols-3 lg:grid-rows-5 lg:gap-x-10">
            {site.serviceAreas.map((area, index) => <li key={area} data-tina-field={tinaFieldAttr(settings, "serviceAreas", index)} className="flex h-[52px] items-center gap-3 border-b border-chip-line text-[17px]"><MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />{area}</li>)}
          </ul>
          <p data-tina-field={tinaFieldAttr(doc, "caption")} className="mt-7 text-[15px] leading-6 text-light-muted">{copy.caption}</p>
        </div>
      </div>
    </section>
  );
}
