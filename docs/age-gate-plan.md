# Technical Plan: 18+ Age Gate (SideQuest)

> Status: Draft v1 · Companion to [`gamification-spec.md`](./gamification-spec.md)
> Researched against the **bundled Next 16 docs** in `node_modules/next/dist/docs/` (this repo runs a modified Next 16 — APIs differ from older training data; see §3.1). Not legal advice — have counsel review §6 before launch.

---

## 1. Goal & scope

**Goal:** No one reaches 18+ content/events without first passing an age gate. Today the app asks nothing — this closes that gap.

**In scope:** A hard, app-wide gate that blocks the catalog/events behind an age check; a neutral date-of-birth (DOB) self-attestation flow; enforcement in Next 16; data-minimized storage of an age **band** only.

**Out of scope (for Phase 1):** Government-ID / biometric verification, accounts/login, and per-event 21+ rules (cannabis/alcohol/casino nuance) — these are L1/L2, sketched in §2 for later.

---

## 2. Assurance levels (tiered)

| Level | Method | Stops | Friction | When |
|---|---|---|---|---|
| **L0** | Self-attested DOB (neutral date entry, *not* a yes/no checkbox) | Casual/accidental under-18 access; establishes "we asked" | Low | **Ship first** |
| **L1** | Third-party verification (Persona / Yoti / Stripe Identity) on sensitive actions (host/join an 18+ event) | Determined under-18 users on high-risk actions | Medium | When events + accounts land |
| **L2** | OS/store age signal (Google Play Age Signals API, Apple Declared Age Range) or zero-knowledge age proof | Self-attestation lying; near-frictionless | Low (native only) | When wrapped as a native/PWA store app |

**Recommendation:** Ship **L0 now** — it's the legally meaningful "did you ask?" baseline, needs no backend, and works on the current static app. Layer L1 on the sensitive actions once accounts exist; adopt L2 the moment there's a store wrapper (it's the compliant path under the 2025 App Store Accountability Acts: Utah, Texas, Louisiana, with more states + federal following; brackets are 0–12 / 13–15 / 16–17 / 18+).

---

## 3. Architecture in Next 16

### 3.1 Verified Next 16 API facts (load-bearing — differ from older Next)
Cited from the bundled docs under `node_modules/next/dist/docs/`:
- **`middleware.ts` → renamed to `proxy.ts`** at project root; the function is `export function proxy()`; same `config.matcher`. `middleware.ts` is deprecated. *(`.../03-file-conventions/proxy.md`, `.../01-getting-started/16-proxy.md`)*
- **Proxy defaults to the Node.js runtime**; setting the `runtime` config option in proxy throws. *(`proxy.md`)*
- **`cookies()` from `next/headers` is async** — must `await cookies()`; `.set()`/`.delete()` are only allowed inside a **Server Action or Route Handler**, never during render. *(`.../04-functions/cookies.md`)*
- Inside `proxy.ts` you use `request.cookies.get()` / `response.cookies.set()` — **not** `next/headers`. *(`proxy.md`)*
- Route Handlers live at `app/api/.../route.ts`; `ctx.params` is a **Promise**. *(`.../03-file-conventions/route.md`)*
- Auth pattern: proxy does an **optimistic** cookie-only check; the **authoritative** check belongs in a Data Access Layer (DAL) / Server Action near the data. A matcher exclusion also skips Server Functions on that path, so re-check inside each action. *(`.../02-guides/authentication.md`)*

### 3.2 Defense-in-depth (three layers, not one)
1. **`proxy.ts` (optimistic redirect):** if the `sq_age` cookie is missing/invalid, redirect to `/age-gate`. Fast, cheap, runs at the edge of every matched request. *Not* trusted as the sole gate.
2. **Gated layout (`verifyAgeGate()` in a DAL):** the layout wrapping protected routes calls an authoritative check that verifies the cookie's HMAC signature and the band server-side. This is the real gate.
3. **Per-action re-check:** any Server Action that creates/joins an 18+ event re-calls `verifyAgeGate()` (matcher exclusions can bypass the proxy).

### 3.3 Request flow
```
First visit → proxy.ts sees no valid sq_age cookie → redirect /age-gate
  → user enters DOB → Server Action: derive band, DISCARD raw DOB,
    set signed httpOnly sq_age cookie (or hard-fail if under 18)
  → redirect back → proxy passes → gated layout verifyAgeGate() confirms → content
Subsequent visits → cookie present & valid → proxy passes → layout re-verifies
```

### 3.4 Code sketches (using the verified Next 16 APIs)

`proxy.ts` (project root):
```ts
import { NextResponse, type NextRequest } from "next/server"
import { isValidAgeCookie } from "@/lib/age-gate" // signature + band check (no DB)

export function proxy(req: NextRequest) {
  const cookie = req.cookies.get("sq_age")?.value
  if (!isValidAgeCookie(cookie)) {
    const url = req.nextUrl.clone()
    url.pathname = "/age-gate"
    url.searchParams.set("next", req.nextUrl.pathname)
    return NextResponse.redirect(url)
  }
  return NextResponse.next()
}

export const config = {
  // gate everything except the gate page, static assets, and the age API
  matcher: ["/((?!age-gate|api/age|_next|favicon.ico|.*\\.svg).*)"],
}
```

Server Action (`app/age-gate/actions.ts`) — the only place the DOB exists:
```ts
"use server"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { bandFromDob, signAgeCookie } from "@/lib/age-gate"

export async function submitAge(formData: FormData) {
  const dob = String(formData.get("dob")) // YYYY-MM-DD, never stored
  const band = bandFromDob(dob)            // "0-12" | "13-15" | "16-17" | "18+"
  if (band !== "18+") redirect("/age-gate?denied=1")

  const jar = await cookies()               // async in Next 16
  jar.set("sq_age", signAgeCookie(band), {  // HMAC-signed, opaque
    httpOnly: true, secure: true, sameSite: "lax",
    maxAge: 60 * 60 * 24 * 180,             // 180d → re-verify
    path: "/",
  })
  redirect("/")
}
```

`lib/age-gate.ts` carries `bandFromDob`, `signAgeCookie` (HMAC via `AGE_GATE_SECRET`), `isValidAgeCookie`, and `verifyAgeGate()` (the authoritative DAL check). No raw DOB ever crosses the function boundary into storage.

---

## 4. Data model (minimal)

No database required for L0. The entire state is one signed cookie:

```
sq_age = base64( "18+" ) + "." + HMAC_SHA256("18+" + verifiedAt, AGE_GATE_SECRET)
```

When accounts arrive (gamification spec, Phase 1), persist only:
```ts
interface AgeVerification {
  band: "18+"          // never the raw DOB
  method: "self" | "id" | "store-signal"
  verifiedAt: string   // ISO
  expiresAt: string    // re-verify cadence
}
```
New env var required: **`AGE_GATE_SECRET`** (HMAC key). Add to `.env.local` and deployment secrets.

---

## 5. UX

- **Neutral DOB entry** (month/day/year selects), not a "Are you 18? ✓" box — a real DOB field is the defensible standard.
- **Under-18 fail state:** a calm "SideQuest is 18+ — come back when you're older" page; do not let them retry-spam into a pass (rate-limit / brief block).
- **Re-verification** every 180 days (cookie maxAge) or on cookie loss.
- **Accessibility:** labeled inputs, keyboard-navigable, screen-reader friendly, no timed traps.
- **Not dark-pattern-y:** one clear path, no nagging, honest copy. (Ties to the dark-patterns guardrails in the gamification spec §9.)

---

## 6. Privacy & compliance

- **Data minimization:** derive the band, **discard the raw DOB immediately**, store only the band + timestamp. Never warehouse DOB/PII for L0.
- **Transit:** `secure` + `httpOnly` cookie; HTTPS only.
- **Retention/deletion:** band expires (180d); on account deletion, drop the verification record.
- **Privacy policy:** disclose that an age check occurs, what's stored (band only), retention, and any L1 third-party processor.
- **Teen-data caution:** under-18 users are turned away, not tracked. Be deliberate about COPPA/teen-privacy exposure if any under-18 data is ever collected (avoid it).
- **Jurisdiction:** App Store Accountability Acts vary by state and are evolving — **counsel review before launch.**

---

## 7. Edge cases & bypass resistance

| Vector | L0 self-attest | Mitigation / higher level |
|---|---|---|
| User clears cookie | Re-gated on next visit | Working as intended |
| User lies about DOB | Not stopped | L1 (ID) on sensitive actions; L2 store signal |
| Shared device | Cookie is per-browser | Tie to account when accounts land |
| VPN / region spoof | N/A for self-attest | Relevant only for geo rules |
| Direct API hit (matcher excludes `/api/age`) | Proxy skipped | Per-action `verifyAgeGate()` re-check (§3.2) |
| Tampered cookie | Rejected | HMAC signature check in `isValidAgeCookie` |

**Honest framing:** L0 stops accidents and establishes "we asked"; it does **not** stop a determined liar. That's L1/L2's job.

---

## 8. Phased task breakdown

**Phase 1 — L0 gate (shippable on the current static app, no DB):**
1. Add `AGE_GATE_SECRET` to env. *AC: app boots; secret loaded server-side only.*
2. `lib/age-gate.ts` — `bandFromDob`, `signAgeCookie`, `isValidAgeCookie`, `verifyAgeGate`. *AC: unit tests for band boundaries (leap years, exactly-18-today) + signature tamper rejection.* (touches: new file)
3. `app/age-gate/page.tsx` + `actions.ts` — neutral DOB form + Server Action. *AC: 18+ sets cookie & redirects; <18 hits fail state; DOB never persisted.* (new files)
4. `proxy.ts` at root with matcher. *AC: no-cookie request to `/` redirects to `/age-gate`; valid cookie passes.* (new file) **← note: `proxy.ts`, not `middleware.ts`**
5. Gated layout calls `verifyAgeGate()`. *AC: forged cookie with matcher bypass still blocked by layout.* (touches: a protected layout — coordinate with whoever owns `app/layout.tsx`)
6. Under-18 fail page + light rate-limit on retries. *AC: rapid resubmits don't trivially pass.*

**Phase 2 — L1 on sensitive actions (after accounts/events):**
7. Integrate a verification provider; gate host/join of 18+ events behind it; persist `AgeVerification`.

**Phase 3 — L2 store/ZK signal (after native wrapper):**
8. Read Play Age Signals / Apple Declared Age Range; prefer store signal over self-attest; explore ZK age proof.

---

## 9. Open questions / decisions for the founder
- **Gate scope:** gate the *entire* app (simplest, matches "everything is 18+") or only event/host actions? Recommend whole-app given the catalog (dispensaries, casinos, bars).
- **21+ content:** cannabis/alcohol/casino may need 21+, not just 18+ — do we add a second band now or later?
- **Coordination:** Phase 1 step 5 edits a layout currently being changed by the live-events work — sequence to avoid conflicts.
- **Provider choice** for L1 (Persona vs. Yoti vs. Stripe Identity) — cost/UX/coverage trade-off.
- **Re-verification cadence** — 180d proposed; acceptable?

---

### Research provenance
Next 16 API facts verified against `node_modules/next/dist/docs/` (`proxy.md`, `cookies.md`, `route.md`, `authentication.md`, `01-getting-started/16-proxy.md`). Regulatory context: US App Store Accountability Acts (Utah/Texas/Louisiana 2025), Google Play Age Signals API, Apple Declared Age Range, zero-knowledge age-proof frameworks (2025).
