"use client";

import { useEffect, useRef, useState } from "react";
import { Button, buttonVariants, Link } from "@heroui/react";
import { Menu, MessageCircle, Motorbike, Phone, X } from "lucide-react";
import { site as defaultSite, type Site } from "@/config/site";
import { childDoc, tinaFieldAttr } from "@/lib/tina-field-attr";
import type { TinaDocs } from "@/components/Landing";
import defaultCopy from "../../../content/site/navbar.json";

export default function Navbar({
  copy = defaultCopy,
  site = defaultSite,
  tinaDocs,
}: { copy?: typeof defaultCopy; site?: Site; tinaDocs?: TinaDocs } = {}) {
  const doc = tinaDocs?.navbar;
  const settings = tinaDocs?.settings;
  const labels = childDoc(settings, "labels");
  const phone = childDoc(settings, "phone");
  const navLinks = [
    { label: site.labels.howItWorks, href: site.links.howItWorks, field: "howItWorks" },
    { label: site.labels.fares, href: site.links.fares, field: "fares" },
    { label: site.labels.coverage, href: site.links.coverage, field: "coverage" },
    { label: site.labels.safety, href: site.links.safety, field: "safety" },
    { label: site.labels.faq, href: site.links.faq, field: "faq" },
  ];
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    function handleResize() {
      if (window.innerWidth >= 1024) setOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [open]);

  return (
    <header className="site-header luxe-dark sticky top-0 z-50 text-dark-ink">
      <div className="relative mx-auto flex h-[63px] max-w-[1200px] items-center gap-2 px-5 md:px-8">
        <a
          href={site.links.main}
          className="flex min-h-11 shrink-0 items-center gap-2 rounded-full"
        >
          <span className="hidden size-9 items-center justify-center rounded-medium bg-primary text-primary-foreground min-[360px]:flex">
            <Motorbike className="size-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span data-tina-field={tinaFieldAttr(settings, "name")} className="text-[15px] font-semibold leading-none tracking-tight">
              {site.name}
            </span>
            <span data-tina-field={tinaFieldAttr(settings, "tagline")} className="mt-1 hidden text-[15px] font-normal leading-tight text-dark-muted sm:block lg:hidden xl:block">
              {site.tagline}
            </span>
          </span>
        </a>

        <nav
          aria-label={copy.mainNavigationLabel}
          data-tina-field={tinaFieldAttr(doc, "mainNavigationLabel")}
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-0.5 lg:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              data-tina-field={tinaFieldAttr(labels, link.field)}
              className="inline-flex min-h-11 items-center rounded-full px-3 text-base font-medium text-dark-muted hover:bg-plum hover:text-dark-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href={site.phone.call}
            className="inline-flex size-11 shrink-0 items-center justify-center gap-2 rounded-full text-base font-medium text-dark-ink no-underline hover:bg-plum hover:no-underline lg:w-auto lg:px-3"
            aria-label={`Call ${site.name}`}
          >
            <Phone className="size-4" aria-hidden="true" />
            <span data-tina-field={tinaFieldAttr(phone, "tel")} className="hidden xl:inline">{site.phone.display}</span>
            <span data-tina-field={tinaFieldAttr(labels, "call")} className="hidden lg:inline xl:hidden">{site.labels.call}</span>
          </Link>

          <a
            href={site.links.book}
            data-tina-field={tinaFieldAttr(labels, "book")}
            className={buttonVariants({ size: "sm", className: "min-h-11 whitespace-nowrap px-1.5 text-base font-medium sm:px-3" })}
          >
            {site.labels.book}
          </a>

          <Button
            ref={menuButtonRef}
            isIconOnly
            size="sm"
            variant="outline"
            className="min-h-11 min-w-11 lg:hidden"
            aria-label={open ? copy.closeMenuLabel : copy.openMenuLabel}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onPress={() => setOpen((value) => !value)}
          >
            {open ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

        <div
          id="mobile-menu"
          hidden={!open}
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-64px)] overflow-y-auto border-t border-dark-line bg-ink px-5 pb-5 pt-3 lg:hidden"
        >
          <nav aria-label={copy.mobileNavigationLabel}
            data-tina-field={tinaFieldAttr(doc, "mobileNavigationLabel")} className="grid gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                data-tina-field={tinaFieldAttr(labels, link.field)}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-center text-base font-medium text-dark-ink hover:bg-plum"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 grid gap-1 border-t border-dark-line pt-4">
            <Link
              href={site.phone.call}
              className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-base font-medium text-dark-ink no-underline hover:bg-plum hover:no-underline"
            >
              <Phone className="size-4 text-dark-muted" aria-hidden="true" />
              <span data-tina-field={tinaFieldAttr(phone, "tel")}>{site.phone.display}</span>
            </Link>
            <Link
              href={site.phone.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-base font-medium text-dark-ink no-underline hover:bg-plum hover:no-underline"
            >
              <MessageCircle className="size-4 text-dark-muted" aria-hidden="true" />
              <span data-tina-field={tinaFieldAttr(labels, "whatsapp")}>{site.labels.whatsapp}</span>
            </Link>
          </div>
        </div>
    </header>
  );
}
