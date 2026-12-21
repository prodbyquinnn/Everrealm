# Account and feedback milestone

Approved by Creative Director: Supabase account system first, owner account with secure server-authorized cheat panel, and in-game feedback/comment section. Desktop playtesting is prioritized while mobile access is unavailable.

Deliverables in this slice:
- Supabase Auth email/password account UI.
- Per-user cloud save table and owner-only feedback review via RLS.
- Owner-only RPC cheat endpoint with server-side role verification.
- Feedback submit form and owner review list.
- Setup guide and environment template.

Status: **Implemented as integration scaffold, not live/verified**. Supabase project must be created/configured and credentials supplied in environment; owner must be manually assigned in private SQL after signup; then test on desktop. Next step: fully wire the account panel to game boot/save/autosave, make cheat results update local state safely, add account recovery/provider options, run CI and browser smoke tests, then continue roadmap phases 23–30.
