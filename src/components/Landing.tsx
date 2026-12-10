import Navbar from "@/components/sections/Navbar";
import Hero from "@/components/sections/Hero";
import HowItWorks from "@/components/sections/HowItWorks";
import Fares from "@/components/sections/Fares";
import Coverage from "@/components/sections/Coverage";
import Safety from "@/components/sections/Safety";
import Faq from "@/components/sections/Faq";
import LeadForm from "@/components/sections/LeadForm";
import Footer from "@/components/sections/Footer";
import { createSite, sectionId } from "@/config/site";
import type { LandingContent, Section } from "@/config/landing-content";

/** Live Tina documents per section (preview only); used for click-to-edit. */
export type TinaDocs = Partial<Record<Section, unknown>>;

export default function Landing({ content, preview = false, tinaDocs }: {
  content: LandingContent;
  preview?: boolean;
  tinaDocs?: TinaDocs;
}) {
  const site = createSite(content.settings, content.fares);
  return (
    <>
      <Navbar copy={content.navbar} site={site} tinaDocs={tinaDocs} />
      <main id={sectionId(site.links.main)} className="bg-background">
        <Hero copy={content.hero} site={site} tinaDocs={tinaDocs} />
        <HowItWorks copy={content.howItWorks} site={site} tinaDocs={tinaDocs} />
        <Safety copy={content.safety} site={site} tinaDocs={tinaDocs} />
        <Fares copy={content.fares} site={site} tinaDocs={tinaDocs} />
        <Coverage copy={content.coverage} site={site} tinaDocs={tinaDocs} />
        <Faq copy={content.faq} site={site} tinaDocs={tinaDocs} />
        <LeadForm copy={content.leadForm} site={site} preview={preview} tinaDocs={tinaDocs} />
      </main>
      <Footer copy={content.footer} site={site} tinaDocs={tinaDocs} />
    </>
  );
}
