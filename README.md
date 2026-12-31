# Scam Shield: Digital Survival — Phase 4 beta

A Beyond Games fictional educational adventure for adult learners. Thirty days, 64 encounters per run drawn from a 72-scenario bilingual bank, simulated phone, wallet, marketplace, career, investments and social apps. Seven guided days then neutral decisions and source-selection investigation. Replay variations on eight days, five chapters, weekly fictional allowance, consequence and recovery mechanics, per-app learning journal and local browser saves. Existing Phase 1 progress migrates automatically; completed seven-day runs can continue at Day 8. All amounts and events are fictional. The mission centre offers five themed case packs, a six-case weekly challenge keyed to Monday Malaysia time, local personal-best medals, 11 achievement badges, and resumable practice separate from campaign progress. Installable scoped PWA caches both campaign and practice with no external runtime dependencies. A first online visit is required; physical installation depends on device/browser.

All activity, funds and accounts are fictional. No passwords, account information or real transfers are requested; the simulated decisions do not contact any real services. The game is practice, not a fraud-identification service or professional certification. Official help resources are separated into the real-world help panel.

## Run
Serve the repository root as a static site over HTTP(S). No build or backend is needed for guest mode. Optional Google Authentication and Cloud Firestore use the Beyond Games project; a network connection and the project owner-only Firestore allowlist are required for cloud operations. Cloud progress contains campaign, missions, achievements and language only; guest/account slots stay separate. Cloud conflicts require explicit record choice. Offline PWA play, JSON backup/restore and cross-device record loading are supported. GitHub Pages hosts the same root.

## Validate
`npm test` (Node 24) — tests scenario integrity, permutations, all decision paths, 30-day progression and Phase 1 save migration, recovery, local-save validation and insufficient funds.

## Education references
- https://www.bnm.gov.my/financial-consumers/scams-and-fraud/
- https://www.malaysia.gov.my/en/topics/hotline-nsrc-997
- https://semakmule.rmp.gov.my/
- https://www.sc.com.my/investment-checker
- https://www.cybersecurity.my/portal-main/services/cyber999-overview

Feedback and suggestions: private Google-authenticated submissions in the existing Firebase project; no game progress or email is submitted. Guest gameplay remains unchanged. Feedback writes use a paired batch with a 10-minute per-account/per-game cooldown. Owner reviews submissions in Firestore gameFeedback. The cloud status distinguishes the active save mode, Google authentication and actual sync result.


### Optional usage analytics
The public game/portal entry pages offer adult opt-in Google Analytics, disabled by default. Declining does not affect gameplay or cloud saves. Privacy & analytics preferences are shared on the same website; they can be changed at any time. Game events contain a fixed game identifier and event name only, plus sanitized page/referral metadata. No player identity, scores, answers, company/band names or saved game content are intentionally sent. No ads or Google Signals. Guest analytics counts are browser-based estimates, not exact people; offline and opted-out visits are not recorded. Cloud, feedback and recovery pages do not load the tag.
