# NAHRAWESS RESORT & THALASSO website

## Direction
An elegant Mediterranean hotel website in sea blue, white, restrained sand and soft gold, with large authentic hotel photographs, editorial headings, generous spacing and subtle motion. Beach holidays and thalasso receive equal prominence. A Book Now action remains visible on mobile.

Only the supplied facts will be published. Missing details will read **[TO COMPLETE]**; missing photos will be labeled. No invented prices, reviews, facilities, policies or medical claims.

## Sitemap
Each page will have English, French and Arabic versions, including full right-to-left Arabic layout:
- Home
- Rooms & Suites
- Thalasso & Spa
- Dining & Bars
- Pools & Beach
- Family & Entertainment
- Events
- Offers
- Gallery
- Location
- FAQ
- Contact
- Booking Policies
- Privacy and cookie preferences
- Booking request / booking journey

German and further languages can be added without redesigning the site.

## Photography
Use approved, genuine photos of this hotel only, including Booking.com photos when reuse is authorized. Verify that photos depict the correct property before selecting them. No generated hotel views or borrowed resort photos. Import optimized copies into website storage; do not hotlink third-party galleries. Create responsive modern-format images, descriptive alt text and lazy loading below the first screen.

A reliable exact Booking.com property page was not found in the initial search; the listing link or original photo files will be needed before importing that source.

## Booking experience
1. Dates and guests, including children's ages.
2. Room and board selection.
3. Extras and thalasso requests.
4. Guest details.
5. Review total, taxes, cancellation conditions and charged currency.
6. Hosted secure payment, only after a compatible live booking/payment connection is approved and tested.
7. Verified confirmation from the booking system.

**Until live availability is connected:** offer a clearly labeled booking request, with no claim of availability or confirmed reservation and no payment collection. Requests need a working delivery destination before being described as sent. Thalasso enquiries follow the same honest request-only approach.

Rates, seasonal rules, minimum stays, promo codes and inventory belong in one booking system, not a second competing rate editor. Show TND/EUR only with an approved exchange-rate source and explicit charged currency.

## Booking-system decision and running costs
First preference: keep the hotel's existing system if it offers a suitable booking engine. Otherwise obtain property-specific quotes and confirm Tunisia onboarding, payment compatibility, language support and integration access before choosing.

| Option | Fit | Cost evidence | Outstanding checks |
| --- | --- | --- | --- |
| SiteMinder | Channel management; Plus includes direct booking capabilities | Property-specific pricing must be obtained; public page does not expose a usable amount | Existing PMS connection, Tunisia support, payment partners and API eligibility |
| Cloudbeds | Combined PMS/channel manager/booking engine through its One offering | Quote required | Tunisia onboarding, local acquiring, Konnect/ClicToPay compatibility and API access terms |
| HotelRunner | PMS, distribution and sales packages | Public Essential minimums: Manage $19.95/month, Sell $29.95/month, Complete $39.95/month, with percentage-based charges | Confirm percentage calculation, package coverage, property eligibility, Tunisia support and integration terms |

Sources: [SiteMinder pricing](https://www.siteminder.com/pricing/), [Cloudbeds pricing](https://www.cloudbeds.com/pricing/), [HotelRunner pricing](https://hotelrunner.com/en/pricing/). These are research indications, not quotations or promised contract terms.

### Payment candidates
- **Konnect:** official public page advertises no setup/subscription fee, 1.3% for Tunisian/e-dinar cards, 2.9% for international cards and 2 TND per bank transfer. Merchant approval, current contract, taxes, settlement currency, refunds and booking-engine compatibility still need confirmation. [Official source](https://konnect.network/en/services/payment-gateway/)
- **ClicToPay:** assess with the hotel's bank and booking provider. Fees, foreign-card authorization, settlement, refunds, sandbox access and contract conditions are not yet verified; no amount is assumed.

Use hosted checkout and never store card details. A payment connection must not be added independently of reliable inventory handling.

### Other running costs
Lovable subscription/hosting, Cloud database/storage usage when enabled, domain renewal, transactional email, and any booking-engine/API fees. Exact totals depend on the selected plans, usage, room count and contracts; no fixed monthly total can be responsibly quoted yet. Optional WhatsApp automation or chat would be separately scoped; a simple contact link needs a verified number.

## Delivery stages and approval gates
1. **Design preview:** home page and shared navigation, approved hotel photography or labeled missing-image spaces, visible booking-request action. No live transactions.
2. **Pages and languages:** all public pages, approved copy, English/French/Arabic, language-specific URLs and Arabic layout. Translation and missing hotel facts reviewed by the hotel.
3. **Booking and enquiries:** connect the chosen booking engine or build delivered booking requests; add treatment and appointment requests. Confirm actual receipt before calling enquiries operational.
4. **Payments:** only after merchant/engine approval; sandbox-test success, failure, duplicate submissions, cancellations and refunds before any live collection.
5. **Staff dashboard:** secure staff logins, scoped roles, editable text/photos/offers/enquiries and activity history. Booking rates remain in the chosen inventory system.
6. **Launch checks and staff guide:** mobile, accessibility, all languages, loading speed, enquiry delivery, live booking read-back, cancellations, payment failures, privacy/cookie consent, analytics and a simple staff guide.

Each stage ends with a preview identifying what works, what is simulated and what requires hotel accounts or contracts. Do not proceed to implementation until this plan is approved.

## Quality and legal checks
Aim for WCAG 2.2 AA and good mobile Core Web Vitals. Add unique page metadata, hotel structured data limited to verified facts, and a multilingual sitemap. Booking-step analytics must respect cookie choices. Plan spam protection, duplicate-request/payment safeguards, service-backed backups and retention rules. Privacy and booking policies require hotel/legal review for Tunisian law and GDPR; the website cannot certify legal compliance.

## Essential inputs
- Current PMS/channel manager/booking engine, or confirmation that none exists.
- Permission to reuse Booking.com hotel photography; exact listing or original photo files if needed.
- Before enquiry delivery: verified hotel email and optional WhatsApp number.
- Before priced/live booking: approved rooms, board options, rates, taxes, terms and merchant contracts.

## Technical approach
Use this platform's supported TanStack Start, React, TypeScript and Tailwind stack rather than Next.js. Use Lovable Cloud for persistent content, enquiries, secure staff access and storage when those stages are approved. Keep translations organized for additional languages and use locale-specific public URLs. App integrations run securely on the server; use the selected booking engine as the sole source of truth for inventory.
