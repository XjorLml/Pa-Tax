# F19: Request limits on sign-in and directory search

Governing contract: [SDD abuse limits](../../docs/SDD.md#errors-diagnostics-and-security) ("rate limits on sign-in, message sending and directory search, counted per server instance") and its error row "Too many requests: a request to wait; no automatic retry loop". No PRD requirement of its own; the working values are [PRD D37](../../docs/PRD.md#open-decisions). UI: [DESIGN](../../docs/DESIGN.md#screen-and-component-states), Directory and Sign-in rows. Approach: [plan](plan.md). Tracking: [tasks](tasks.md).

## Intent and scope

A script that asks for the directory or starts sign-in over and over should be slowed down before it reaches the database or Google, without getting in the way of people.

- **Existing behavior:** sending messages is limited to 20 a minute for each account ([F07 CH09](../chat/spec.md)), and reports to 10 a day ([F10 RB04](../report-block/spec.md)). Nothing limits directory requests or sign-in. [F16](../deployment-oci/spec.md) left both out as "a separate change".
- **Authorized change** (the user, 2026-12-07): asked whether to add Cloudflare's verification page to the test site, the agent recommended the SDD's planned rate limits first, and the user answered "ok go with the rate limits first".
  - **Directory** (`/`, every search, sort and page): 60 requests a minute for each network address.
  - **Sign-in:** 10 a minute for each address, for each of its three steps: "Continue with Google", the provider's return address (`/signin-google`), and the site's callback. One whole sign-in uses one of each.
  - **Past a limit:** the directory answers 429 with a request to wait; a sign-in step sends the browser to the sign-in page with a request to wait.
- **Working values:** 60 and 10 a minute are the agent's choice, for the owner to confirm (PRD D37). Each can be changed in the settings without a new build.
- **Exclusions:**
  - Cloudflare's verification page and Turnstile. The page needs Cloudflare's proxy, which [ADR 013](../../docs/adr/013-shared-proxy-xjordev-subdomains.md) rules out; Turnstile needs script on static forms (SDD render modes). Neither is decided.
  - Limits on other pages: profiles, the sign-in page itself, reviews, uploads and the workspace.
  - Counts shared between several servers. The site runs as one instance ([STATUS](../../docs/delivery/STATUS.md#remaining-gates-and-decisions) G18).
  - Blocking an address for longer than its window, and any list of blocked addresses.
- **Authorization evidence:** the user's message of 2026-12-07, quoted above.

## Acceptance scenarios

| ID / contract | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| RL01 / SDD abuse limits | One address asks for the directory up to its limit, then once more | Up to the limit the directory answers as usual. The next request answers 429 with a `Retry-After` header. The page keeps its search form with the text typed, and shows "You're searching quickly", "Wait a moment and try again." and Try again, which links to the same search. Nothing is searched, so the database isn't reached | Web tests, with and without a database |
| RL02 / SDD abuse limits | While that address is past its limit: another address asks for the directory; the same address opens another page | Neither is affected | Web test |
| RL03 / SDD errors ("a request to wait") | The window ends | The address can search again. Requests refused meanwhile used nothing up, so asking again doesn't make the wait longer | Web test with a 2-second window |
| RL04 / SDD abuse limits, R04 | One address presses "Continue with Google" past its limit | The browser returns to the sign-in page, which shows "Too many sign-in attempts. Wait a moment and try again." and still offers the button. The starting page is kept for the next try. Google isn't contacted | Web test |
| RL05 / SDD abuse limits | One address asks for the provider's return address (`/signin-google`, or archived Microsoft's `/signin-microsoft`) past its limit, in any letter case | The sign-in page with the request to wait. The provider's handler isn't reached, so no code is exchanged with the provider | Web test |
| RL06 / SDD abuse limits | One address asks for the site's callback past its limit; one address makes one whole sign-in | The sign-in page with the request to wait and the starting page kept. Each step has its own count, so one whole sign-in uses one of each and is never refused by its own earlier steps | Web test |
| RL07 / SDD abuse limits | Two IPv6 addresses in one /64 network; an IPv4 address written in IPv6 form | The two are counted together, because one subscriber usually holds a whole /64. The IPv4 one is counted as IPv4 | Unit and web tests |
| RL08 / SDD abuse limits | A request reaches the app with no address | All such requests share one count, so a missing address never switches the limit off | Web test |
| RL09 / [SETUP](../../docs/SETUP.md#local-development) | No settings; `RateLimits:Directory:Permits`, `RateLimits:Directory:WindowSeconds`, `RateLimits:SignIn:Permits` or `RateLimits:SignIn:WindowSeconds` set; one of them not a whole number of 1 or more | The working values; the set values; the site refuses to start and names the setting | Unit and web tests |
| RL10 / SDD diagnostics | Requests are refused | One warning line a minute for each limit (event 1901), with the limit's name and how many were refused. The address is never logged | Web tests |
| RL11 / SDD "Behind the proxy" | Through Caddy, a visitor sends their own `X-Forwarded-For` header, different on every request | Caddy replaces it with the connection's address, so a visitor can't choose the address they're counted under and is still limited | Docker on the development PC; the test site after deployment |

## State, dependencies, and unresolved decisions

- **Where the counts live:** in the server's memory, in fixed windows, one count for each address and limit. A restart or a redeploy clears them. Nothing is stored in the database, and there's no migration.
- **Which address:** the one Caddy forwards in `X-Forwarded-For` ([SDD "Behind the proxy"](../../docs/SDD.md#errors-diagnostics-and-security)). People behind one shared address (an office, or a mobile network that shares addresses among its subscribers) share a count. That's why the values are generous.
- **Depends on ADR 013's "DNS only":** if Cloudflare's proxy were ever turned on, Caddy would see Cloudflare's addresses and every visitor through one Cloudflare server would share a count. Caddy would first have to be told to trust Cloudflare's address ranges.
- **Design:** the prototype draws no "too many requests" state. The directory state is the prototype's `stateHTML`, placed where the load error goes, and the sign-in notice is the prototype's `banner warn inline`. The wording follows the chat's "You're sending messages quickly. Wait a moment and try again." (F07 CH09). Recorded in DESIGN.
- **Open, for the owner (PRD D37):**
  - the two working values;
  - whether the privacy policy should say that a visitor's network address is used for up to a minute, in memory, to count requests. Today it names "sending limits" under keeping the site secure, and says the application logs hold no addresses, which stays true. A change to that text is a new legal version (F11), so the agent didn't make one.

## Evidence limits

Execution is recorded in [tasks](tasks.md), [STATUS](../../docs/delivery/STATUS.md) and the [evidence record](../../docs/delivery/evidence/2026-12-07-f19-request-limits.md). Not shown by the tests: the limits on the deployed site, and the two states on phones, with a screen reader or in browsers other than Edge.
