"use client";

import { useEffect, useMemo } from "react";
import { hashFromQuery, useTina } from "tinacms/dist/react";
import Landing, { type TinaDocs } from "@/components/Landing";
import { landingContent, type LandingContent, type Section } from "@/config/landing-content";
import { sectionId } from "@/config/site";
import { previewValues, type previewQuery } from "@/lib/tina-preview";
import { anchorError, clockError, fareError, fareKeys, hoursOrderError, phoneError } from "@/lib/site-validation.mjs";

type PreviewRequest = ReturnType<typeof previewQuery>;

function formIdFor(request: PreviewRequest) {
  return hashFromQuery(JSON.stringify({ query: request.query, variables: request.variables }));
}

/** One live Tina document. The routed section's form is selected in the sidebar. */
function useSection(section: Section, request: PreviewRequest, selected: boolean) {
  const original = landingContent[section];
  const initial = useMemo(() => ({
    site: { ...original, __typename: request.typename },
  }), [original, request.typename]);
  const { data } = useTina({
    query: request.query,
    variables: request.variables,
    data: initial,
    ...(selected ? { experimental___selectFormByFormId: () => formIdFor(request) } : {}),
  });
  return data?.site;
}

function merged<K extends Section>(key: K, edited: unknown): LandingContent[K] {
  return previewValues(landingContent[key], edited) as LandingContent[K];
}

export default function Preview({ section, requests }: {
  section: Section;
  requests: Record<Section, PreviewRequest>;
}) {
  const settingsEdited = useSection("settings", requests.settings, section === "settings");
  const navbarEdited = useSection("navbar", requests.navbar, section === "navbar");
  const heroEdited = useSection("hero", requests.hero, section === "hero");
  const howItWorksEdited = useSection("howItWorks", requests.howItWorks, section === "howItWorks");
  const faresEdited = useSection("fares", requests.fares, section === "fares");
  const coverageEdited = useSection("coverage", requests.coverage, section === "coverage");
  const safetyEdited = useSection("safety", requests.safety, section === "safety");
  const faqEdited = useSection("faq", requests.faq, section === "faq");
  const leadFormEdited = useSection("leadForm", requests.leadForm, section === "leadForm");
  const footerEdited = useSection("footer", requests.footer, section === "footer");

  const links = landingContent.settings.links;
  const anchors: Partial<Record<Section, string>> = {
    howItWorks: sectionId(links.howItWorks),
    fares: sectionId(links.fares),
    coverage: sectionId(links.coverage),
    safety: sectionId(links.safety),
    faq: sectionId(links.faq),
    leadForm: sectionId(links.book),
  };

  useEffect(() => {
    const anchor = anchors[section];
    const target = section === "footer" ? document.querySelector("footer") : anchor && document.getElementById(anchor);
    if (target) target.scrollIntoView({ behavior: "instant" });
    // Anchors derive from the published settings links, which are static here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  let issue: string | undefined;
  if (settingsEdited && "phone" in settingsEdited && "hours" in settingsEdited) {
    const { phone, hours, links: editedLinks } = settingsEdited as {
      phone?: { tel?: unknown };
      hours?: { opens?: unknown; closes?: unknown };
      links?: Record<string, unknown>;
    };
    const phoneIssue = phoneError(phone?.tel);
    const opensIssue = clockError(hours?.opens);
    const closesIssue = clockError(hours?.closes);
    const badLink = editedLinks
      ? Object.entries(editedLinks).find(([, value]) => anchorError(value))
      : undefined;
    issue = phoneIssue ? `Phone: ${phoneIssue}`
      : opensIssue ? `Opening time: ${opensIssue}`
      : closesIssue ? `Closing time: ${closesIssue}`
      : hoursOrderError(hours?.opens, hours?.closes)
      ?? (badLink ? `Section link (${badLink[0]}): ${anchorError(badLink[1])}` : undefined);
  }
  if (!issue && faresEdited && "base" in faresEdited) {
    for (const key of fareKeys) {
      const error = fareError((faresEdited as Record<string, unknown>)[key]);
      if (error) {
        issue = `${key === "perKm" ? "Price per kilometre" : key === "base" ? "Base fare" : "Minimum fare"}: ${error}`;
        break;
      }
    }
  }

  const settingsInvalid = Boolean(issue && settingsEdited && "phone" in settingsEdited);
  const faresInvalid = Boolean(issue && !settingsInvalid && faresEdited && "base" in faresEdited);

  const content = {
    settings: settingsInvalid ? landingContent.settings : merged("settings", settingsEdited),
    navbar: merged("navbar", navbarEdited),
    hero: merged("hero", heroEdited),
    howItWorks: merged("howItWorks", howItWorksEdited),
    fares: faresInvalid ? landingContent.fares : merged("fares", faresEdited),
    coverage: merged("coverage", coverageEdited),
    safety: merged("safety", safetyEdited),
    faq: merged("faq", faqEdited),
    leadForm: merged("leadForm", leadFormEdited),
    footer: merged("footer", footerEdited),
  } as LandingContent;

  const tinaDocs: TinaDocs = {
    settings: settingsEdited,
    navbar: navbarEdited,
    hero: heroEdited,
    howItWorks: howItWorksEdited,
    fares: faresEdited,
    coverage: coverageEdited,
    safety: safetyEdited,
    faq: faqEdited,
    leadForm: leadFormEdited,
    footer: footerEdited,
  };

  return (
    <>
      {issue && <p role="alert">Preview showing published values. {issue}</p>}
      <Landing content={content} preview tinaDocs={tinaDocs} />
    </>
  );
}
