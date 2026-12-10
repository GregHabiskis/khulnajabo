import { HardHat, MapPin, MessageCircle } from "lucide-react";
import RoadTexture from "@/components/RoadTexture";
import { site as defaultSite, type Site } from "@/config/site";
import { childDoc, itemDoc, tinaFieldAttr } from "@/lib/tina-field-attr";
import type { TinaDocs } from "@/components/Landing";
import defaultCopy from "../../../content/site/hero.json";
import styles from "./Hero.module.css";

export default function Hero({
  copy = defaultCopy,
  site = defaultSite,
  tinaDocs,
}: { copy?: typeof defaultCopy; site?: Site; tinaDocs?: TinaDocs } = {}) {
  const doc = tinaDocs?.hero;
  const settings = tinaDocs?.settings;
  const fares = tinaDocs?.fares;
  const labels = childDoc(settings, "labels");
  const phone = childDoc(settings, "phone");
  const location = childDoc(settings, "location");
  const minimumRowIndex = Array.isArray(childDoc(fares, "rows"))
    ? (childDoc(fares, "rows") as { fareKey?: string }[]).findIndex((row) => row?.fareKey === "minimum")
    : -1;
  const minimumLabel = site.fares.rows?.find((row) => row.fareKey === "minimum")?.label ?? "";
  const stats = [
    { value: site.serviceAreas.length, label: copy.areasCoveredLabel, valueField: tinaFieldAttr(settings, "serviceAreas"), labelField: tinaFieldAttr(doc, "areasCoveredLabel") },
    { value: `${site.fares.currency}${site.fares.minimum}`, label: minimumLabel, valueField: tinaFieldAttr(fares, "minimum"), labelField: minimumRowIndex >= 0 ? tinaFieldAttr(itemDoc(fares, "rows", minimumRowIndex), "label") : undefined },
    { value: copy.cashLabel, label: copy.dropOffLabel, valueField: tinaFieldAttr(doc, "cashLabel"), labelField: tinaFieldAttr(doc, "dropOffLabel") },
    { value: copy.helmetValue, label: copy.helmetRideLabel, valueField: tinaFieldAttr(doc, "helmetValue"), labelField: tinaFieldAttr(doc, "helmetRideLabel") },
  ];

  return (
    <section id="hero" className="luxe-dark relative isolate overflow-hidden bg-ink text-white">
      <RoadTexture crop="hero" />
      <div className="relative z-10 mx-auto flex min-h-[clamp(520px,72vh,720px)] max-w-[1200px] flex-col px-5 pt-[clamp(40px,5vw,72px)] md:px-8">
        <div className="grid flex-1 items-center gap-12 pb-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div>
            <h1 data-tina-field={tinaFieldAttr(doc, "headingBefore")} className="max-w-[11ch] text-[clamp(2.75rem,6.2vw,5.25rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-white">{copy.headingBefore}<span data-tina-field={tinaFieldAttr(location, "city")}>{site.location.city}</span></h1>
            <p data-tina-field={tinaFieldAttr(doc, "description")} className="mt-5 max-w-[46ch] text-lg leading-8 text-dark-muted">{copy.description}</p>
            <div className="mt-8 flex flex-col gap-3 lg:flex-row">
              <a href={site.links.book} data-tina-field={tinaFieldAttr(labels, "book")} className="inline-flex h-[52px] items-center justify-center rounded-medium bg-primary px-6 font-semibold text-white transition-colors hover:bg-primary-on-ink">{site.labels.book}</a>
              <a href={site.phone.call} className="inline-flex h-[52px] items-center justify-center rounded-medium border border-dark-muted px-6 font-semibold text-white transition-colors hover:bg-plum"><span data-tina-field={tinaFieldAttr(doc, "callLabel")}>{copy.callLabel}</span>{" "}<span data-tina-field={tinaFieldAttr(phone, "tel")}>{site.phone.display}</span></a>
            </div>
            <a href={site.phone.whatsapp} data-tina-field={tinaFieldAttr(labels, "whatsapp")} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-dark-ink hover:text-white"><MessageCircle className="size-4" aria-hidden="true" />{site.labels.whatsapp}</a>
          </div>
          <div className="relative mx-auto w-full max-w-[440px] self-center">
            <div aria-hidden="true" className="pointer-events-none absolute -inset-20 rounded-full bg-[radial-gradient(ellipse,color-mix(in_srgb,var(--primary)_20%,transparent),transparent_70%)]" />
            <div className={styles.ticketShadow}>
              <div className={`${styles.ticket} relative bg-paper text-light-ink`}>
                <div className="px-6 pt-7 sm:px-9 sm:pt-9">
                  <span data-tina-field={tinaFieldAttr(doc, "exampleTripLabel")} className="inline-flex rounded-full border border-chip-line bg-mist px-3 py-1 text-[15px] font-semibold text-light-muted">{copy.exampleTripLabel}</span>
                  <div className="mt-8 flex gap-4 pb-8">
                    <div className="flex w-6 flex-col items-center pt-1" aria-hidden="true">
                      <span className="size-4 shrink-0 rounded-full border-2 border-primary" />
                      <span className={`${styles.connector} my-2 h-10 border-l-2 border-dotted border-primary`} />
                      <span className={`${styles.dropNode} flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-white`}><MapPin className="size-3.5" /></span>
                    </div>
                    <div className="space-y-6">
                      <div><p data-tina-field={tinaFieldAttr(doc, "pickupLabel")} className="text-sm text-light-muted">{copy.pickupLabel}</p><p data-tina-field={tinaFieldAttr(doc, "examplePickup")} className="text-[22px] font-semibold">{copy.examplePickup}</p></div>
                      <div><p data-tina-field={tinaFieldAttr(doc, "dropLabel")} className="text-sm text-light-muted">{copy.dropLabel}</p><p data-tina-field={tinaFieldAttr(doc, "exampleDrop")} className="text-[22px] font-semibold">{copy.exampleDrop}</p></div>
                    </div>
                  </div>
                </div>
                <div className="mx-6 border-t border-dashed border-gold sm:mx-9" />
                <div className="flex h-[104px] flex-col justify-center gap-1.5 px-6 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-9">
                  <div><p data-tina-field={tinaFieldAttr(doc, "fareLabel")} className="text-sm text-light-muted">{copy.fareLabel}</p><p data-tina-field={tinaFieldAttr(fares, "base")} className="mt-1 whitespace-nowrap text-[24px] font-semibold tabular-nums">{site.fares.currency}{site.fares.base} {copy.perKmPrefix}{site.fares.currency}{site.fares.perKm}{copy.perKmSuffix}</p></div>
                  <span data-tina-field={tinaFieldAttr(doc, "helmetLabel")} className="inline-flex items-center gap-1.5 self-start rounded-full border border-chip-line bg-mist px-3 py-2 text-[15px] font-semibold text-light-ink sm:self-auto"><HardHat className="size-4 shrink-0 text-primary" aria-hidden="true" />{copy.helmetLabel}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <dl className="grid grid-cols-2 border-t border-dark-line lg:grid-cols-4">
          {stats.map((stat, index) => <div key={stat.label} className={`flex flex-col py-5 ${index % 2 ? "border-l border-dark-line pl-5 sm:pl-8" : index === 2 ? "lg:border-l lg:border-dark-line lg:pl-8" : ""} ${index >= 2 ? "border-t border-dark-line lg:border-t-0" : ""}`}><dt data-tina-field={stat.labelField} className="order-2 text-[15px] text-dark-muted">{stat.label}</dt><dd data-tina-field={stat.valueField} className="mb-1 text-[22px] font-semibold leading-tight text-white tabular-nums">{stat.value}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
