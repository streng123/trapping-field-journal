# Trapping Assistant — static, no AI
This version runs on GitHub Pages, with direct Supabase authentication and private record synchronization. The repository contains only the public application shell; do not commit backups, credentials, trap locations, or personal records. The browser uses a publishable API key, and the database enforces account-level row security. No OpenAI API or Render app server is required.

## Publish
In the new repository choose Settings → Pages → Source: GitHub Actions. Run the Publish static app workflow. It uploads only public/; it also attempts to build a DNR reference snapshot on each deployment and daily. Official source links work if the snapshot cannot be retrieved.

## Move your records
On the old app, sync first and export a JSON backup. On the new URL sign in with the same Supabase email and password. The app downloads your existing cloud record; if an old device has unsynced changes, resolve them before switching. Do not delete the old app until you confirm counts and locations. Old advisor chats remain in backup data only; no new AI requests are possible.
