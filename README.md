# LALIT STORE

Your Apps. One Store. A static Android APK download website for GitHub Pages.
No backend, no admin panel, no database. All app data lives in `data/apps.json`.

## 1. Deploy on GitHub Pages

1. Create a new repository on GitHub, for example `lalit-store`.
2. Upload every file and folder in this project (or `git push` them).
3. Go to **Settings > Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
5. After a minute the site opens at `https://<your-username>.github.io/lalit-store/`.

All paths are relative, so the site works inside a repository subdirectory.

## 2. Upload an APK (GitHub Releases)

Do not commit APK files to the repository.

1. Open your repository and click **Releases > Draft a new release**.
2. Create a tag, for example `v1.0.0`.
3. Drag your `.apk` file into the **Attach binaries** area.
4. Click **Publish release**.
5. Right-click the APK link and copy it. It looks like:
   `https://github.com/<user>/<repo>/releases/download/v1.0.0/my-app.apk`

## 3. Add a new app

1. Put the app icon in `assets/icons/` (for example `my-app.png`, 512x512 recommended).
2. Put screenshots in `assets/screenshots/`.
3. Add an entry to `data/apps.json`:

```json
{
  "id": "my-app",
  "name": "My App",
  "developer": "Your Name",
  "category": "Tools & Utility",
  "version": "1.0.0",
  "apkSize": "12 MB",
  "updated": "2026-12-25",
  "icon": "assets/icons/my-app.png",
  "screenshots": ["assets/screenshots/my-app-1.png"],
  "description": "What the app does.",
  "whatsNew": "First release.",
  "permissions": ["INTERNET", "CAMERA"],
  "downloadUrl": "https://github.com/<user>/<repo>/releases/download/v1.0.0/my-app.apk",
  "featured": false,
  "trending": false,
  "premiumAuthorized": false,
  "premiumFeatures": []
}
```

Valid categories: Entertainment, Music & Audio, Video Players, Education, Productivity,
Tools & Utility, Photography, Social Apps, Others.

Set `featured` or `trending` to `true` to show the app in those home page sections.
Set `premiumAuthorized` to `true` only if you have the right to show premium features.

4. Commit the change. The site updates automatically.

## 4. Update an existing app

1. Upload the new APK to a new GitHub Release (for example `v1.1.0`).
2. Change `version`, `updated`, `whatsNew` and `downloadUrl` in `data/apps.json`.
3. Commit the change.

## 5. Set your community links and contact email

Open `app.js` and fill in the `CONFIG` block at the top:

- `whatsappUrl`: your WhatsApp channel link
- `telegramUrl`: your Telegram channel link
- `contactEmail`: your contact email

## 6. Deploying website updates

Change `CACHE_VERSION` in `service-worker.js` (for example `lalit-store-v2`) on each deploy.
This makes visitors' browsers load the new version and clears old caches.

## 7. App icons for PWA install

`assets/icons/icon-192.png` and `assets/icons/icon-512.png` are used for Add to Home Screen.
Replace them with your official logo when you have it.

## Download counts

Counts are stored in each visitor's browser (localStorage) and are labelled as device-local.
They are never presented as global downloads. To add a real global counter later, a backend
(for example a small serverless function) would be needed; `app.js` has a single `bumpDl()`
function where that call can be added.

## Legal pages

`terms.html` and `disclaimer.html` contain general text. Have them reviewed before publishing
a public store.
