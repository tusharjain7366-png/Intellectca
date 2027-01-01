# IntellectCA • 1 January 2027

The root index.html is the self-contained student website for Vercel. The files in website/ are the editable preview source. Run python project/build.py from the repository root to rebuild index.html after edits. The existing YouTube importer and GitHub Actions workflow are preserved. Never put service secrets in the frontend or repository.

## Current state

Includes IST scheduling and playlist classes, focus tools, browser-local notes and plans, email code sign-in UI, 16 groups and study partner matching. Guest matches are examples. Desktop Chrome extension source is in companion/. Use its README to test. Chrome cannot block installed apps. A scheduled start requires a visible awake browser with consent and may require pressing Play.

## Before release

- Review website/setup.html for Supabase email and community setup. Run database/community.sql only after review. Do not rerun the lecture setup on an existing installation.
- Confirm live email delivery and test with separate adult accounts. Assign moderators and check reports. Test privileges, consent, deletion, retention and legal requirements before student access.
- Check faculty and channel mapping, playback, mobile layout and reminders. Payments are disabled.
- Keep preview deployments private when testing. The branch itself is public in a public repository. Use a deployment allowlist for public files.
- Browser notes, student accounts, Supabase data, secrets and service configurations are outside this source backup.
