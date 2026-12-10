import { sectionId, site as defaultSite, type Site } from "@/config/site";
import { childDoc, itemDoc, tinaFieldAttr } from "@/lib/tina-field-attr";
import type { TinaDocs } from "@/components/Landing";
import defaultCopy from "../../../content/site/fares.json";
import styles from "./Fares.module.css";

export default function Fares({ copy = defaultCopy, site = defaultSite, tinaDocs }: { copy?: typeof defaultCopy; site?: Site; tinaDocs?: TinaDocs } = {}) {
  const doc = tinaDocs?.fares;
  const labels = childDoc(tinaDocs?.settings, "labels");
  const amounts = new Map([["base", site.fares.base ?? defaultSite.fares.base], ["perKm", site.fares.perKm ?? defaultSite.fares.perKm], ["minimum", site.fares.minimum ?? defaultSite.fares.minimum]]);
  const example = Math.max(amounts.get("minimum")!, amounts.get("base")! + 5 * amounts.get("perKm")!);
  return (
    <section id={sectionId(site.links.fares)} aria-labelledby="fares-title" className="bg-lilac text-light-ink">
      <div className="section-shell grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 id="fares-title" data-tina-field={tinaFieldAttr(doc, "heading")} className="luxe-heading">{copy.heading}</h2>
          <p data-tina-field={tinaFieldAttr(doc, "description")} className="luxe-body mt-5 max-w-sm text-light-muted">{copy.description}</p>
          <a href={site.links.book} data-tina-field={tinaFieldAttr(labels, "book")} className="mt-6 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">{site.labels.book}</a>
        </div>
        <div className="w-full max-w-[520px] lg:justify-self-end">
          <div className={styles.ticketShadow}>
            <div className={`${styles.ticket} bg-paper`}>
              <dl className="px-5 pt-2 sm:px-8">
                {copy.rows.map((row, index) => <div key={row.fareKey} className="flex items-baseline justify-between gap-4 border-b border-chip-line py-5 last:border-b-0"><dt data-tina-field={tinaFieldAttr(itemDoc(doc, "rows", index), "label")} className="text-[17px] text-light-ink">{row.label}</dt><dd data-tina-field={tinaFieldAttr(doc, row.fareKey)} className="text-[32px] font-semibold leading-none tabular-nums sm:text-[40px]">{site.fares.currency}{amounts.get(row.fareKey)}</dd></div>)}
              </dl>
              <div className={`${styles.divider} mx-5 sm:mx-8`} />
              <div className="h-[112px] px-5 py-4 sm:px-8"><div className="flex h-full items-center justify-between gap-4 rounded-2xl bg-primary/[.08] px-5"><span data-tina-field={tinaFieldAttr(doc, "meaningHeading")} className="text-[17px] text-primary">{copy.meaningHeading}</span><span className="text-[32px] font-semibold tabular-nums text-primary sm:text-[40px]">{site.fares.currency}{example}</span></div></div>
            </div>
          </div>
          <p data-tina-field={tinaFieldAttr(doc, "caption")} className="mt-4 text-[15px] text-light-muted">{copy.caption}</p>
        </div>
      </div>
    </section>
  );
}
