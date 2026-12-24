# Odyssey design system proposal

The working direction is Digital Passport. A dated entry gives the first visit a visible home and naturally distinguishes repeat visits from first discoveries. Borrow Cartographer’s symbol legend and Social Activity’s persistent Log. Start with World, Activity, Log and Passport in a thumb-reachable rail. Discover lives inside World and the place picker. Log is a sheet that returns to the initiating screen. Preserve scroll, selection and map camera on dismissal.

| Token | Value | Use |
|---|---|---|
| paper / ink | #f6f2e8 / #202d29 | Canvas and reading text |
| accent / on accent | #90452e / white | Confirmation, selected destination |
| rule / secondary | #c8c4b9 / #505b55 | Dividers and supporting text |
| spacing | 4, 8, 12, 16, 24, 32 pt | Row interiors through section separation |
| headline / body / caption | Georgia 32 / system 17 / system 14 | Narrative title, controls, metadata |
| target / motion | 44 pt minimum / 160 ms | Native press, receipt fade |

PlaceRow pairs a name with its locality. AudienceControl defaults to Only me. VisitReceipt carries the persisted state and links to World. DateRow distinguishes visit ordinal from place count. MapLegend uses shape plus words. FeedEntry contains one destination, appreciation and save. Reuse these components across layouts. Dynamic Type wraps titles and stacks controls, VoiceOver reads place then audience then action. Announce confirmation once. Provide a list equivalent for every map action. Reduce Motion uses an immediate state change. Always retain typed search when reopening a failed picker.

## Evaluation before field testing

Scores are heuristic predictions, 1–5, in order: originality, usability, emotional appeal, consistency, logging efficiency, accessibility, feasibility, scalability, competitive distinction.

| Concept | Scores | Interaction tradeoff and implementation |
|---|---|---|
| Editorial | 4/4/5/4/3/4/4/3/4 | Narrative lead gives a place context. Assets and long titles compete with one-handed capture. Stack the composition at large text. |
| Cartographer | 4/3/4/5/4/3/3/5/4 | Pin selection makes wrong matches apparent outdoors. Dense indoor clusters and screen readers require an equivalent place list. Native map cost arrives on first paint. |
| Social | 2/5/3/4/5/5/5/4/2 | Familiar feed and stable controls make saving easy. An empty network weakens the opening screen. Native lists scale well. |
| Passport | 5/4/5/5/5/4/5/4/5 | The ledger supplies immediate solo value. Pair text counts with stamps so decoration never carries state. Virtualize long histories. |
| Quiet | 4/3/4/4/5/4/4/3/4 | One candidate minimizes choice under good GPS. Explicit change-place and back actions matter when confidence falls. Avoid gesture-only transitions. |

Compare five-destination navigation in Editorial, four destinations plus action in Passport, map/drawer in Cartographer, and activity-first in Social. Quiet tests progressive disclosure. Reconsider the recommendation if participants repeatedly miss friends’ saves or cannot find manual search. A physical-device trial must establish actual timing.

## Revised prototype direction

Open on Editorial Explorer. A cream field guide, walnut action controls, muted green book cloth and an italic place title give the neighborhood its own identity. The featured venue has one explicitly private Log action. From the rail, selecting a labeled Log row commits the visit and returns to context with an inline receipt. Place details retain the longer path for audience, reactions and notes. Studio controls start collapsed.

## Current default · Discover by interest

Use Social Activity’s warm white, dark ink and muted red with system sans-serif throughout. Adopt Passport’s private visit history. The opening decision is what to do outdoors. Offer a mystery alongside interests and keep Log accessible throughout. Display the current outing after navigation or relaunch.

## Discovery Atlas

The current entry point uses a responsive full-width layout, place photography, ink-green surfaces, warm white, and one muted red logging action. On phones the destination rail sits at the bottom. A mystery clue conceals the destination until reveal. Nearby options show category and walking time before selection. The selected outing replaces the mystery lead until logged or ended. Earlier comparison concepts are available in design-reference/studies.html.

## Mobile social routes

Activity is the launch screen. A shared outing combines its author, route line and ordered places in one object. Primary navigation is a persistent five-item bottom rail with Log at its center. Route sharing requires an explicit preview and confirmation. The map is an illustrated prototype and public-venue stops are chosen manually.
