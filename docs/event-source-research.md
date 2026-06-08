# Event Source Research

Last checked: 2026-06-08

## Sources

- UW uses Trumba for campus-wide and departmental public events. The Seattle campus calendar exposes an iCal feed at `https://www.trumba.com/calendars/sea_campus.ics`, which SideQuest can consume without an API key.
- Ticketmaster Discovery API supports event search by `stateCode`, `classificationName`, date sorting, venue data, prices, images, event notes, and public URLs. SideQuest uses it for music, comedy, sports, and theater when `TICKETMASTER_API_KEY` is configured.
- SeatGeek remains useful as an optional concert fallback when `SEATGEEK_CLIENT_ID` is configured.
- Ticketmaster says age restrictions should be confirmed on the event page or venue site. SideQuest should only treat age as known when event text explicitly says all ages, 18+, or 21+.

## Product Rules

- The 18+ filter includes known all-ages and known 18+ events. It excludes known 21+ and unknown-age events.
- UW events default to "usually public" unless the calendar text says student-only, UW NetID, faculty, staff, or UW community.
- Cannabis-related quest language must be treated as 21+ in Washington and should not be paired with driving or venue entry assumptions.
- Comedy and nightlife venues often vary by show, so event cards should continue to show "Check age" unless the source provides an explicit age signal.

## SideQuest Layer

The event is the anchor, not the whole quest. Good generated hooks should add one small constraint:

- Fit rule before a show.
- Food stop after a UW game.
- Random unknown act at a festival.
- Character/backstory rule for comedy.
- Public-campus detour for non-students.
