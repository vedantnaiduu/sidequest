# SideQuest docs

Start here to understand *why* the project is built the way it is.

## Onboarding
- [**../README.md**](../README.md) — what SideQuest is, how to run it
- [**../CONTRIBUTING.md**](../CONTRIBUTING.md) — setup, project map, how to add data
- [**architecture.md**](architecture.md) — how the code fits together

## Product spec
- [**../SPEC.md**](../SPEC.md) — objective, success criteria, tech stack, structure

## Decisions (ADRs)
Significant technical decisions and their rationale. Don't delete old ones — write a
new ADR that supersedes them.
- [**ADR-001: Time-of-day as a scoring modifier**](decisions/ADR-001-time-of-day-scoring.md)

## Feature specs
- [**gamification-spec.md**](gamification-spec.md) — XP, levels, badges, quest lines
- [**age-gate-plan.md**](age-gate-plan.md) — age labeling for events (all-ages / 18+ / 21+)
- [**event-source-research.md**](event-source-research.md) — live event source notes

## Writing docs
When you make a decision worth remembering, add an ADR under `decisions/` using the
format of ADR-001: Context → Decision → Alternatives Considered → Consequences.
Document the *why*, not the *what* — the code already shows the what.
