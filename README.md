# SideQuest

Spontaneous activity discovery for Sammamish, Issaquah, the Eastside, Seattle, and UW-adjacent nights out.

SideQuest mixes curated local activities with live events so a normal plan can become a layered quest: outfit challenge before comedy, UW campus detour before a volleyball game, food stop after a show, or a 21+ 420-friendly hang that stays honest about age and safety.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Live Events

UW Seattle campus events work without an API key through the public Trumba iCal feed.

Optional paid-event sources:

```bash
cp .env.local.example .env.local
```

Then add:

- `TICKETMASTER_API_KEY` for concerts, comedy, sports, theater, and festivals.
- `SEATGEEK_CLIENT_ID` as an optional concert fallback.
- `UW_EVENTS_ICS_URL` only if overriding the default UW Seattle calendar feed.

Age labels are conservative. SideQuest only marks all-ages, 18+, or 21+ when the source text says so; otherwise cards show `Check age`.

## Commands

```bash
npm run dev
npm run build
npm run lint
```

## Docs

New here? Start with these:

- [CONTRIBUTING.md](CONTRIBUTING.md) — setup and how to add activities, vibes, and quests
- [docs/architecture.md](docs/architecture.md) — how the code fits together
- [docs/](docs/README.md) — full index: spec, ADRs, and feature specs
- [SPEC.md](SPEC.md) — product objective and success criteria
