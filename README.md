# Khulna Jabo

A single-page landing site for **Khulna Jabo**, a motorbike taxi service in
Khulna, Bangladesh. Visitors can see how the service works, check sample
fares, browse covered areas, and request a ride.

![Preview](preview.png)

Built with Next.js App Router, TypeScript, Tailwind CSS v4, HeroUI v3, and
lucide-react.

- Static pages, TinaCMS for editing site content, and ShipMyForm for ride requests.
- No application database or customer accounts. ShipMyForm stores ride requests; Tina stores site copy in Git.

## Requirements

- Node.js 22
- pnpm

## Local development

```fish
pnpm install
pnpm dev
```

Open http://localhost:3000.

Other scripts:

```fish
pnpm lint
pnpm test
pnpm build
pnpm start
```

## Editing content

Tina’s **Site content** collection groups the copy by section, including form
labels, validation and confirmation messages, navigation, SEO, and shared
settings. **Settings and SEO** contains the brand, phone, hours, service areas,
and **Shared links and buttons**. Edit a shared label once to update every
matching navigation link or button. **Fares table** starts with the three prices.
The public site reads the version of `content/site/` in the deployed Git commit.
No Tina API call is needed to view the site or request a ride.

### Edit locally

```fish
pnpm tina:dev
```

Open <http://localhost:3000/admin/index.html> for the editor and
<http://localhost:3000> for the site. Saving in the local editor updates the
matching JSON file. Review and commit that change when you're ready to publish.
Use this development editor only on a trusted local machine; it does not
require a sign-in.

### Enable the live admin

1. In [TinaCloud](https://app.tina.io/), create a project for
   `GregHabiskis/khulnajabo`. When installing the Tina GitHub App, grant
   access to **only this repository**. Use `main` as the production branch.
2. In the Tina project, allow the production site URL
   `https://khulnajabo.vercel.app` and invite only the people who should
   have edit access.
3. In **Vercel → Project Settings → Environment Variables**, set
   `NEXT_PUBLIC_TINA_CLIENT_ID` and `TINA_TOKEN` (the TinaCloud read-only token)
   for production builds. Keep `TINA_TOKEN` private and never prefix it with
   `NEXT_PUBLIC_`. The Tina branch defaults to `main`; `NEXT_PUBLIC_TINA_BRANCH`
   can override it if needed.
4. Redeploy, then sign in at
   <https://khulnajabo.vercel.app/admin/>. Open **Site content**
   and select a section. Edits appear in the preview as you type without
   changing the public site. Saving writes to GitHub; redeploy the site
   (automatically once the Vercel Git connection below is authorized) to publish.

Without both build variables, the production admin URL returns 404 rather
than exposing the unauthenticated local editor. The public site still builds.

Use the international phone number (for example, `+8801911678797`) to control
the displayed number and both contact links. Enter service hours in `HH:MM`
with 24-hour values. Keep named placeholders such as `{name}` intact in
messages so the booking details can be filled in. Fares remain samples;
replace them in **Fares table** before advertising them as live rates.

### Colours and shape

The visual system is defined in `src/app/globals.css`. The semantic palette
maps to the existing HeroUI v3 tokens. Use `bg-content1` through `bg-content4`
for surfaces, `border-divider` for separators, and `outline-focus` for focus
indicators. Use 12px `rounded-medium` controls, 14px `rounded-large` panels,
and fully rounded chips. The project-local OpenCode skills in
`.opencode/skills/` cover audit, implementation, and verification separately.

There is no dark mode and no theme toggle, by design.

HeroUI's stylesheet is imported component by component at the top of
`globals.css` to keep the CSS small. If you add a new HeroUI component, add its
component CSS import there too (for example
`@import "@heroui/styles/components/badge.css" layer(components);`).

## The ride request form

The form in `src/components/sections/LeadForm.tsx` checks:

- Name, phone, pickup, destination, date, and time are all required.
- Phone numbers are stripped of spaces and hyphens. The form accepts `01`
  followed by nine digits, with or without the `+88` prefix.
- Pickup and destination show the coverage-area list as autocomplete options.
- The date and time must be within the published service hours and cannot
  be earlier than the current minute in Khulna, regardless of device time zone.

Nothing is stored in a database. Submissions go to ShipMyForm.

- Success confirms that ShipMyForm accepted the request. A rider still needs
  to call back to confirm the trip.

### How ShipMyForm is wired

`LeadForm.tsx` posts URL-encoded fields (`name`, `phone`, `pickup`,
`destination`, `date`, `time`, and the `_gotcha` honeypot) directly to the
ShipMyForm endpoint `https://shipmyform.com/f/frm_MZnvTrBopjCcXYd3Y8ks`.
The form only accepts submissions from `khulnajabo.vercel.app`, and email
notifications to the ShipMyForm account owner are on. A Telegram connector
exists but requires ShipMyForm Starter, so Telegram alerts are off on the
free plan. Add one in the ShipMyForm dashboard after upgrading if wanted.
Do not paste bot tokens or other secrets into this repository or chat.

Submissions from localhost are rejected by the allowed-domains setting, so
the form’s error state will show locally; test real submissions only on the
deployed site.

## Live deployment

- Site: <https://khulnajabo.vercel.app>
- Vercel project: `ringlume/khulnajabo`
- GitHub: <https://github.com/GregHabiskis/khulnajabo>

`vercel.json` sets the framework and build command (`pnpm test && pnpm
build`), so tests run before every production build. The Tina client and
token are production environment variables in Vercel (copied from the old
Netlify project); without them the site still builds but `/admin/` is omitted.

The Vercel Git connection is not linked yet: the CLI could not connect the
renamed repository. In the Vercel dashboard (Project → Settings → Git),
connect `GregHabiskis/khulnajabo` so pushes to `main` deploy automatically.
Until then, deploy from this machine with:

```fish
pnpm dlx vercel deploy --prod
```

### Form notifications

ShipMyForm emails the account owner for each accepted submission. Confirm
that inbox is monitored. With the inbox owner’s approval, submit one marked
test request on the live site and confirm receipt in ShipMyForm and email.

## Verification

Before shipping, run:

```fish
pnpm lint
pnpm test
pnpm build
pnpm start
```

Then open http://localhost:3000 and check the page at narrow and wide widths.
A real booking submission can only be verified on the deployed site.

## Project structure

```text
vercel.json                      Vercel framework and build command
src/app/globals.css              HeroUI imports and the whole theme
src/app/layout.tsx               Fonts, metadata, LocalBusiness JSON-LD
src/app/page.tsx                 Section order
src/app/robots.ts                robots.txt
src/app/sitemap.ts               sitemap.xml
src/app/icon.svg                 Favicon / app icon
src/components/sections/         Navbar, Hero, HowItWorks, Fares,
                                 Coverage, Safety, Faq, LeadForm, Footer
content/site/                    Editable TinaCMS documents
tina/                            Tina admin configuration and field schema
src/config/site.ts               Shared content and derived contact links
```
