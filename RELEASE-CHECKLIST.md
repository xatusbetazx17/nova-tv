# Nova TV — Release checklist

For every published new version (web + Android + Linux):

1. Bump version in `index.html`; prepend the `NEWS_ENTRIES` item and its
   `newsXXX` text in **all 26 languages** (badge appears in 🔔 Novedades).
2. Deploy web: `node tools/deploy-firebase-hosting.js`; verify live
   (version, new feature, no Disney, kids channels intact).
3. Build APK (versionCode = version without dots, e.g. 1.7.8 → 178;
   existing debug keystore) and Linux AppImage (electron-builder,
   `main.js` untouched); verify embedded `index.html` in both.
4. Update GitHub xatusbetazx17/nova-tv in the same release pass: README
   current version + CHANGELOG + version.json appVersion (parity rule,
   Marcelo Dec 28, 2026). The APK/AppImage are shells (carcasas) that load
   Nova live, so a new GitHub release with both assets is only needed when
   the shell itself changes; then mark it Latest and bump shellVersion.
5. Update in-app download links in `index.html` to the new release,
   redeploy Firebase, verify live links.
6. **Automatic push (approved by Marcelo Dec 15, 2026):** one push per
   published new version — not for small changes — to all clients who
   opted in. Run:

   ```
   node tools/send-push.js "Nova TV vX.Y.Z" "<Spanish Novedades text for this version>"
   ```

   Title is the version; body is the Spanish `newsXXX` text (clients'
   app language varies; Spanish is the default — the full localized
   text is in 🔔 Novedades inside the app). The script reads tokens
   from Firestore `pushTokens/{uid}/devices`, sends via FCM, prunes
   dead tokens, and prints `{sent, failed, pruned, total}`.
   `--dry-run` only counts tokens without sending.
7. Record the release in `~/memory/YYYY-MM-DD.md`.
