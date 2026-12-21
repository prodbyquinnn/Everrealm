# Account, life-slot, and feedback milestone

Approved by the Creative Director:
- Complete player account creation and sign-in.
- A private Owner account with a server-authorized developer panel.
- A player feedback/comment section visible to the Owner.
- Two separate life slots per account, with switching between them.
- Optional paid extra slots may be considered later. No monetization is enabled in this milestone.
- Desktop browser testing is prioritized while the Creative Director has computer access.

## Implemented on the development branch
- Supabase Auth email/password registration and sign-in.
- Email password-reset flow and signed-in password update.
- Account role lookup from the protected profiles table.
- Two cloud life slots, with unique slot numbers 1 and 2 per user.
- Create/save current life, create a fresh second life, switch/load, update, and delete a selected slot.
- Optimistic conflict detection using the selected slot's update timestamp.
- Guest and signed-in feedback submission.
- Owner-only feedback read/update policies.
- Owner-only server RPC actions: +10,000 gold, trait set, max current skills, restore core stats, and SS magic marker.
- Owner actions target only a cloud slot owned by the authenticated Owner.
- Setup guide and environment template.

## Verification status
**In progress. Not live, not end-to-end verified, and not ready to call complete.**

The previous CI run on commit `227c1e9` failed one NPC household test (140/141 passed). The failure was diagnosed: existing household income/expense values were being overwritten during NPC normalization. The normalization code was corrected in commit `2ee6d65`. Account and slot changes were then added in subsequent commits. After fixing the household normalization and the account component's escaped-newline build error, exact-head GitHub Actions run `50747219632` on commit `93cfada0d1b2f94df55dbe7c545212ee38400e5e` passed the full 141-test suite and production build. The account UI is build-verified, but real Supabase integration and desktop end-to-end testing remain open.

External setup still required:
1. Create the Supabase project.
2. Apply `supabase/schema.sql`.
3. Configure email provider and allowed redirect URLs.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the development preview environment.
5. Register the Creative Director's chosen account.
6. Privately promote that exact account to Owner through the SQL statement documented in the schema.
7. Test signup, confirmation, login, reset, two independent slots, cross-device switching, Owner tools, and feedback review on desktop.

ChatGPT does not have direct access to the Supabase project or feedback inbox. The in-game Owner panel is the review interface unless a supported data connection is added later.
