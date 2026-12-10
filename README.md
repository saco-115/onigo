# onigo

## Shared account and leaderboards

The shared account and leaderboard feature uses Supabase Auth and Postgres.

1. Create a Supabase project and run [`supabase-schema.sql`](./supabase-schema.sql) in its SQL Editor.
2. In Authentication settings, enable email/password sign-in and set the site's URL and allowed redirect URL to the deployed game URL.
3. Copy the project's **Project URL** and **anon/public key** into `supabase-config.js`. This browser key is public; never put a `service_role` or secret key in this file.
4. Deploy the site. Players can register with an email, password, and public nickname. Email addresses are not included in leaderboard queries. Configure Supabase's email provider/SMTP for account confirmation emails.

Ranks include lifetime coins earned, total play time, and longest survival for each difficulty. Existing local play time and per-difficulty best survival are imported once for the first account used in that browser. Lifetime coins start counting from this feature onward because older saves did not track total coins earned. New online records are submitted when a signed-in player's run ends.

Leaderboard results are public. Run results are submitted by the browser, so this initial leaderboard is not cheat-proof; do not use it for prizes or other high-stakes rewards.