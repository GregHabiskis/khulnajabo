import { site as defaultSite, sectionId, type Site } from "@/config/site";
import { itemDoc, tinaFieldAttr } from "@/lib/tina-field-attr";
import type { TinaDocs } from "@/components/Landing";
import defaultCopy from "../../../content/site/howItWorks.json";

export default function HowItWorks({ copy = defaultCopy, site = defaultSite, tinaDocs }: { copy?: typeof defaultCopy; site?: Site; tinaDocs?: TinaDocs } = {}) {
  const doc = tinaDocs?.howItWorks;
  return (
    <section id={sectionId(site.links.howItWorks)} aria-labelledby="how-it-works-title" className="bg-mist text-light-ink">
      <div className="section-shell">
        <h2 id="how-it-works-title" data-tina-field={tinaFieldAttr(doc, "heading")} className="luxe-heading">{copy.heading}</h2>
        <ol className="mt-12 grid gap-0 md:mt-16 md:grid-cols-3">
          {copy.steps.map((step, index) => (
            <li key={step.number} className="group relative grid grid-cols-[4rem_1fr] gap-x-5 pb-10 last:pb-0 md:block md:pb-0 md:pr-10">
              <span aria-hidden="true" data-tina-field={tinaFieldAttr(itemDoc(doc, "steps", index), "number")} className="text-[40px] font-light leading-none tabular-nums text-champagne md:text-[56px]">{step.number}</span>
              <div className="absolute left-8 top-13 h-full w-px -translate-x-1/2 bg-champagne group-last:hidden md:left-0 md:right-0 md:top-[4.75rem] md:h-px md:w-auto md:translate-x-0" aria-hidden="true" />
              <div className="md:mt-8 md:pt-7">
                <span className="absolute left-8 top-12 size-2 -translate-x-1/2 rounded-full bg-champagne md:left-0 md:top-[4.55rem] md:translate-x-0" aria-hidden="true" />
                <h3 data-tina-field={tinaFieldAttr(itemDoc(doc, "steps", index), "title")} className="text-xl font-semibold">{step.title}</h3>
                <p data-tina-field={tinaFieldAttr(itemDoc(doc, "steps", index), "body")} className="luxe-body mt-3 max-w-xs text-light-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
