# onigo

## Shared account and leaderboards

The shared account and leaderboard feature uses Supabase Auth and Postgres. Players register with a unique username and password; they do not enter a real email address. The app derives a private synthetic email alias from the username for Supabase Auth.

The player ranking screen has a per-fruit level ranking and a total fruit level ranking. Fruit levels and total levels are submitted with game runs and are also imported from existing local save data when an account is first connected.

After changing the player ranking schema, apply `supabase-schema.sql` in the Supabase SQL editor before deploying the updated client. The live database must contain the `character_levels` and `total_character_level` columns and the `get_character_level_leaderboard` / `get_total_level_leaderboard` RPCs.

1. Create a Supabase project and run [`supabase-schema.sql`](./supabase-schema.sql) in its SQL Editor. If you already ran an older version, run this updated file again to add username checks, update stat syncing, and create missing ranking rows for existing accounts. The local-stat import is versioned so this update allows one corrective import for existing accounts.
2. In Authentication settings, enable the Email provider and disable email confirmations. Users cannot recover a forgotten password, so tell them to keep it safe.
3. Copy the project's **Project URL** and **anon/public key** into `supabase-config.js`. This browser key is public; never put a `service_role` or secret key in this file.
4. Deploy the site. Usernames are unique without regard to letter case. Real email addresses are neither requested nor included in leaderboard queries.

Ranks include coins, highest score, total play time, and longest survival for each difficulty. The first account used in a browser receives its saved local stats. Older saves did not track lifetime coin earnings, so their current coin balance is imported as the starting baseline; coins spent before this migration cannot be reconstructed. Local stats are merged using the greater value rather than added repeatedly. New online records are submitted when a signed-in player's run ends.

Leaderboard results are public. Run results are submitted by the browser, so this initial leaderboard is not cheat-proof; do not use it for prizes or other high-stakes rewards.