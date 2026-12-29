# Trapping Assistant — static, no AI
This version runs on GitHub Pages, with device-local records by default and optional direct Supabase authentication for private cloud backup. The repository contains only the public application shell; do not commit backups, credentials, trap locations, or personal records. The browser uses a publishable API key, and the database enforces account-level row security. No OpenAI API or Render app server is required.

## Publish
In the new repository choose Settings → Pages → Source: GitHub Actions. Run the Publish static app workflow. It uploads only public/; it also attempts to build a DNR reference snapshot on each deployment and daily. Official source links work if the snapshot cannot be retrieved.

## Move your records
On the old app, sync first and export a JSON backup. On the new URL, the app opens without login. To retrieve existing cloud records, open Settings → Optional cloud backup, then sign in with the same Supabase email and password. Alternatively import a JSON backup. Turn off cloud backup in Settings after verifying the restored records if you prefer local-only use. Disabling cloud keeps records on the device and leaves the existing private cloud copy untouched. Export regular backups when using local-only mode. Do not delete the old app until you confirm counts and locations. Old advisor chats remain in backup data only; no new AI requests are possible.
