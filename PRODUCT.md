# Product

<!-- impeccable:product-schema 1 -->

All facts below come from the explicit build brief (headless run; no interview was possible). Items marked *(inferred)* are assumptions.

## Platform

web

## Stack

delegated: Next.js (App Router, TypeScript) on Vercel, Upstash Redis for storage. Chosen in the brief.

## Users

Seven friends in a stock-investing club ("aktieklubben") in Västerås, Sweden: David, Simon, Kristoffer K, Kristoffer E, Jimmy, Robin, Zacke. They use their phones, one-handed, at home the evening before and in pubs during the crawl. *(inferred: dim rooms, cold fingers, a beer in the other hand.)*

## Purpose

Run one "sunkpubsrunda" (dive-bar crawl) on 2026-12-18. Each member secretly registers one "sunkhak" (dive bar) in Västerås kommun. Nobody sees the others' picks until an admin reveals them all at once, together with a walking order.

## Capabilities

- Pick your name from the fixed list, set a 4-digit personal code, register exactly one bar (name + address). Change it with the same code until the reveal.
- Server-side geocoding and duplicate detection. A taken bar answers only "Upptaget – välj ett annat hak": never who, never which.
- Bar must lie in Västerås kommun (incl. Skultuna, Tillberga, Barkarö, Dingtuna, Irsta, Hökåsen, Önsta-Gryta).
- Public status board: who has registered (not what).
- Admin (PIN): reveal, reopen, reset.
- After reveal: all bars, who picked each, Google Maps links, suggested walking order.

## Constraints

- All UI text in Swedish.
- Secrecy before reveal is the core mechanic; no API response may leak other people's bars.
- Light identity protection only (4-digit code); this is a game among friends, not a bank.
- One-off event; no accounts, no email.

## Voice

Swedish, dry, friendly. Light stock-market puns ("teckna", "börsintroduktion", "blankning") on top of dive-bar warmth. Tasteful: the joke is the contrast between prospectus language and sticky floors. Errors stay plain and say what to do.

## Accessibility

Large touch targets (min 48px), body contrast at least 4.5:1, works without animation (prefers-reduced-motion), numeric keyboards for codes.
