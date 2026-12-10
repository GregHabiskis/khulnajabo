import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { landingContent, type Section } from "@/config/landing-content";
import { previewQuery } from "@/lib/tina-preview";
import Preview from "./preview";

export const metadata: Metadata = {
  title: "TinaCMS preview",
  robots: { index: false, follow: false },
};

export function generateStaticParams() {
  return Object.keys(landingContent).map((section) => ({ section }));
}

export default function PreviewPage({ params }: { params: Promise<{ section: string }> }) {
  return <Suspense fallback={null}><DocumentPreview params={params} /></Suspense>;
}

async function DocumentPreview({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!Object.hasOwn(landingContent, section)) notFound();
  const key = section as Section;
  const requests = Object.fromEntries(
    (Object.keys(landingContent) as Section[]).map((name) => [name, previewQuery(name)]),
  ) as Record<Section, ReturnType<typeof previewQuery>>;
  return <Preview section={key} requests={requests} />;
}
