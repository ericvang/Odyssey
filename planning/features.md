# Feature decisions

Effort bands are solo engineering estimates after dependencies exist. S is up to two days, M up to a week, L requires a multi-week spike. Rows below describe additions to the base release. Private means owner-only processing and display. Friends means explicit opt-in and a current friendship check.

| Base slice | Dependency | User payoff | Privacy rule | Band / release |
|---|---|---|---|---|
| Account, username, privacy settings | Cognito | Recover history | Exact username opt-in | M / P0 |
| Nearby candidates and manual lookup | Provider terms, foreground access | Correct place quickly | Discard query coordinates | M / P0 |
| Durable visits, retries and revisits | Identity, SQLite | Confidence after closing app | Scope cache to account | M / P0 |
| World and city passport | Canonical places, visits | Retrieve memories | Owner-only history | M / P0 |
| Friendship, activity, save, appreciate | Mutual edges and authorization | Act on trusted tips | Recheck audience on read | L / P0 |
| Report, block and delete | Social graph | Control exposure | Suppress immediately | M / P0 |
| Notes, photos, collections | Durable logs, media pipeline | Richer recall | Private media by default | M / P1 |
| Adventures, territory, shared visits | Permission and battery trials | Recall a whole outing | Explicit session and consent | L / P2 |
| Lens, historical imagery, annual archive | Licensed material, mature history | Explore change over time | On-demand processing | L / P3 |

## Additional proposals

| Idea and concrete payoff | Dependency | Data boundary | Band / earliest release |
|---|---|---|---|
| Entrance hint recalls which door to use | Place notes | Private | S / P1 |
| Last shelf remembers a bookstore section | Category tags | Private | S / P1 |
| Return reason captures what you missed | Revisit | Private | S / P1 |
| Save provenance recalls who suggested it | Saves | Hide identity after block | S / P1 |
| Same-name disambiguation shows locality | Search | Ephemeral query | S / P0 |
| Undo latest log repairs accidental taps | Delete | Revoke card | S / P0 |
| Around here before resurfaces an old place | World | Foreground only | M / P1 |
| Indoor cluster picker separates floors | Provider floor data | Ephemeral query | M / P2 |
| City shelf downloads a short saved list | SQLite | Account-scoped | M / P1 |
| Before I leave collects trip priorities | Saved places | Private | S / P1 |
| Neighborhood index finds local memories | Aggregation | Private | M / P1 |
| Revisit interval recalls time since last visit | Visit history | Private | S / P1 |
| Quiet afternoon filters personally tagged places | Notes | Private | S / P2 |
| Return together proposes an outing | Mutual invites | Double opt-in | M / P2 |
| One open choice surfaces a single saved place | Saves | On-device | S / P1 |
| Memory pair links two stops in a day | History | Private | M / P2 |
| First and latest compares visits | History | Private | S / P1 |
| Date uncertainty permits month-only memories | Data model | Coarse date | M / P2 |
| Search by former name recalls renamed places | Place aliases | Private lookup | M / P2 |
| Day envelope groups same-day discoveries | Time zones | Private | S / P1 |
| Personal landmark records an unnamed viewpoint | Manual pin | Never auto-share | M / P2 |
| City handoff sends selected suggestions | Collections | Preview recipients | M / P2 |
| Trip postcard selects three public venues | Share renderer | Review before export | M / P2 |
| Rainy-day shelf groups indoor saves | Category data | Private | S / P1 |
| Category blind spot suggests a new interest | Aggregation | On-device | S / P2 |
| Across-town pair suggests nearby saved stops | Place coordinates | On-device | M / P2 |
| Venue correction remembers a mistaken match | Canonical IDs | Private | M / P1 |
| Accessible entrance memo helps a return visit | Notes | Private by default | S / P1 |
| Archive lens reviews one past month | Timeline | Private | S / P1 |
| Moving-day chapter separates two home cities | User-defined dates | Private | M / P2 |
| Acknowledged tip thanks a recommender | Provenance | User initiates | S / P2 |
| Temporary hide suppresses an emotional memory | History | Private | S / P1 |
