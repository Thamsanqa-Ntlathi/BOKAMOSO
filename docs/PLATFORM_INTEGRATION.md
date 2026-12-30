# BOKAMOSO platform integration

This branch adds the account/cloud-storage foundation to the existing React/Vite website. It does not remove the GitHub Pages site or replace the current guest experience.

## Verified status â€” 30 December 2026

- **Vercel:** The bokamoso project exists in the NTLATHI team and is now linked to Thamsanqa-Ntlathi/BOKAMOSO on GitHub. The link is confirmed in Vercel's linked-project context. A new post-link Git push is still required to verify automatic preview deployment end to end.
- **Deployments:** The two earlier Vercel deployments reached READY, but they were manually triggered. Do not treat those earlier builds as proof of automatic Git deployment.
- **Supabase:** The active project is klhkbfssibdrnfxikjry in eu-west-2. It still has its default project name.
- **Database:** public.student_profiles and public.student_plans exist, both have Row Level Security enabled, and both were empty at the last check.
- **Database migrations:** Supabase reports bokamoso_platform_foundation and harden_bokamoso_rls_and_function as applied. The second migration is now recorded in this repository as 20261230113924_harden_bokamoso_rls_and_function.sql.
- **Database security:** The latest Supabase security advisor returned no findings. This is a point-in-time check, not a guarantee that future changes are safe.
- **Vercel environment:** VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are configured for production, preview and development. These are publi¶»§q«^