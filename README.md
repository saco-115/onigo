# onigo

## Shared account and leaderboards

The shared account and leaderboard feature uses Supabase Auth and Postgres. Players register with a unique username and password; they do not enter a real email address. The app derives a private synthetic email alias from the username for Supabase Auth.

1. Create a Supabase project and run [`supabase-schema.sql`](./supabase-schema.sql) in its SQL Editor. If you already ran an older version, run this updated file again to add username checks.
2. In Authentication settings, enable the Email provider and disable email confirmations. Users cannot recover a forgotten password, so tell them to keep it safe.
3. Copy the project's **Project URL** and **anon/public key** into `supabase-config.js`. This browser key is public; never put a `service_role` or secret key in this file.
4. Deploy the site. Usernames are unique without regard to letter case. Real email addresses are neither requested nor included in leaderboard queries.

Ranks include lifetime coins earned, total play time, and longest survival for each difficulty. Existing local play time and per-difficulty best survival are imported once for the first account used in that browser. Lifetime coins start counting from this feature onward because older saves did not track total coins earned. New online records are submitted when a signed-in player's run ends.

Leaderboard results are public. Run results are submitted by the browser, so this initial leaderboard is not cheat-proof; do not use it for prizes or other high-stakes rewards.