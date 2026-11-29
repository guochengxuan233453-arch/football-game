# Football / 67 — Focused online update + club-wide UI

This is an update for your existing Next.js project, not a replacement project. It bundles the requested shared auction market, Buy Now, linked existing inventory and coins, 70% multiplayer movement, simultaneous private moves, 12-second planning, 1575 × 2400 pitch and weak-foot attributes. It redesigns the home page and applies a common navigation, wallet, visual theme and route-specific styling to your existing menus. Existing multiplayer rooms, rematches and PlayStyle support are preserved because the current engines depend on them; no new game modes, chemistry, SBCs, stamina, or ranked systems are added.

## 1. Install (recommended: use the installer)

1. Finish any active matches and market operations. Export your browser club backup from Home or Market. Keep the same permanent website domain and browser profile.
2. Download and unzip `football-focused-update.zip`. The extracted folder is `football-focused-update`.
3. Open your **existing football game project** in VS Code. Open Terminal → New Terminal. You should be in the folder with your main `package.json` and `app` (or `src/app`).
4. Run the installer (assuming the ZIP was extracted in Downloads):

```sh
node ~/Downloads/football-focused-update/apply-update.cjs
```

If you extracted it elsewhere, substitute the actual path; you can type `node ` then drag `apply-update.cjs` from Finder into the terminal and press Enter. Do not run the command from the downloaded update folder. The working directory must be your existing game. You can also pass the game root as an argument to the installer.

The installer detects `app/` vs `src/app/`, copies the replacement pages and helper/server files, wraps the existing root layout without removing its original fonts, metadata or providers, detects actual menu folder names (including `/pack` vs `/packs`, `/squad-builder` vs `/squad`), and writes a timestamped backup of overwritten files to `.football-update-backup-*` in your project. Keep this backup locally and do not commit it; the installer adds it to `.git/info/exclude` when possible. It does not modify existing storage.ts, players.ts, pack logic, squad mechanics, inventory, evolution recipes, exchange recipes, other menu pages, or original image assets. The home page itself is replaced, so if your actual old homepage had custom authentication or unrelated controls, merge those back from the backup.

## 2. Dependencies and deploy

From your game root:

```sh
npm install socket.io-client
cd multiplayer-server
npm install
npm test
cd ..
```

Check the file that Render was missing in your previous failed build:

```sh
ls multiplayer-server/package.json
git check-ignore multiplayer-server/package.json
git status --short
```

`git check-ignore` should print nothing for that file. If it prints the path, inspect and fix your `.gitignore` rule before committing. Do not copy the root game's package.json over the server package.json. Commit both actual package files and lockfiles as appropriate, not `node_modules`, backup directories, `.env.local`, or credentials.

```sh
git add app lib multiplayer-server package.json package-lock.json
# If your game uses src/app and src/lib, replace app lib above with src/app src/lib.
# If your project uses another package manager, stage its actual lockfile instead.
git status --short
git commit -m "Focused online features and club UI"
git push
```

Verify `multiplayer-server/package.json` appears in your GitHub repository on `main`. If you use a different production branch, verify that branch instead. Then make sure Render and Vercel both deploy the same new commit.

Render settings: Root Directory = `multiplayer-server`; Build Command = `npm install`; Start Command = `npm start`. The compiled JS engine is included. If you later edit the server TypeScript engine, run `npm run build:engine` using TypeScript installed locally.

Vercel production variable (existing):
```
NEXT_PUBLIC_MULTIPLAYER_URL=https://football-multiplayer.onrender.com
```
Render variables (existing):
```
FRONTEND_ORIGINS=https://football-game-67.vercel.app
DATABASE_URL=<your Supabase Session pooler PostgreSQL URI including password>
MARKET_ALLOW_LOCAL_LINK=true
MARKET_INVITE_CODES=<optional comma-separated distinct private invite codes>
```
Keep your actual values. Never commit DATABASE_URL or put it in public frontend environment variables. No new Supabase tables need to be manually created by you. Use the existing database. Local linking trusts the old browser-based coin and pack economy, so this is for trusted friends, not a cheat-proof public market. Invite codes are recommended. Do not share your club recovery key.

## 3. What's changed in the UI

- Home: new editorial-style dashboard with persistent sidebar, club balance, collection count, starting XI, sync status, featured multiplayer/arcade/market tiles and detected club destinations.
- Squad builder: striped pitch skin, contrasting formation panel, roster panel, compact buttons and responsive layout. All saved formation coordinates and squad logic are unchanged.
- Packs: gold-accented theme, unified top bar and panels; your pack opening animation, prices and odds stay intact.
- Inventory: blue-accented theme and unified card/panel styles, with the same card collection and actions.
- Market: violet-accented panels and controls, shared live auctions, Buy Now and linking UI.
- Evolution and exchange: distinct pink and amber palettes, accented recipe panels and unified controls; original recipes stay intact.
- Arcade and multiplayer menus: separate accent colours and theme; the sidebar and top bar disappear during the fixed full-screen match itself.
- Tournament, redeem and other discovered menu pages: common navigation, wallet, colour accents, controls and panel styling. Unknown auth/system pages are excluded.

The UI theme works with the earlier actual squad/pack/exchange/evolution markup and the bundled market/gameplay pages. It styles the existing menu elements rather than replacing unknown current page source. If your newest pages use substantially different markup, some inner panels may retain their original appearance; the outer navigation and wallet still apply. The route list is in `app/_club/routes.ts` (or `src/app/_club/routes.ts`) and styles in `app/_club/club.css`. No image assets need to be added. If you want a completely custom individual layout rather than a skin for a menu, use your latest original page source as the basis for that change.

## 4. Link inventory (only if not linked yet)

Open `/market` on your permanent Vercel site. Create or restore your existing online club; save its recovery key privately. Export backup and click Link my existing club. If already linked, do not link again. Use the same original browser profile; each friend must use their own club. Your existing local inventory/coins and online club merge once. Subsequent buys, bids, refunds, listings and sales synchronize into the regular inventory; pack/evolution changes sync when returning to Home or Market. Do not switch tabs or edit the save while syncing. Test with a cheap card first. Do not restore an old save over a linked club. A server-side trade already completed cannot be undone by restoring local backup. Existing old copied online cards may be replaced by original owned versions, so reselect them in the squad if needed.

## 5. Weak foot (optional custom attributes)

Existing cards use defaults; for future cards, add these optional fields inside your own InventoryPlayer type in `lib/storage.ts` (or src/lib):

```ts
preferredFoot?: 'left' | 'right'
weakFoot?: 1 | 2 | 3 | 4 | 5
```

If the fields already exist, don't add them again. Set `preferredFoot: 'left', weakFoot: 4` in player definitions and preserve them when making inventory cards. The engine uses foot direction and the star rating when calculating shots and passes. Five-star weak foot has no penalty. Existing PlayStyles remain supported, but this update does not add new PlayStyles.

## 6. Manual layout setup (only if installer cannot wrap your custom layout)

Back up original project files, merge the update's `app`, `lib` and `multiplayer-server` folders into your actual project locations, then edit existing root `app/layout.tsx` (or src/app/layout.tsx). Do not replace the layout file wholesale. Add:

```tsx
import ClubShell from './_club/ClubShell'
import './_club/club.css'
```

Keep the original children and wrap them:

```tsx
<ClubShell>{children}</ClubShell>
```

Keep all existing providers, fonts, metadata and body classes. The included default `app/_club/routes.ts` uses standard route names; manually adjust its links to existing pages if you skipped the installer. Delete no original routes or files. Do not apply any older archive after this one.

## 7. Verification

The included server test suite passed: 20 complete tactical matches, frozen simultaneous planning, private moves, ordering, timeouts, 70% pacing, pitch geometry, weak-foot power and mirror checks, real-user auction state changes, refunds, Buy Now, expiry, tax, rematches, linked inventory, version conflicts and retry protection. The installer was tested on a synthetic src/app project populated with the actual earlier squad and packs pages; those files were preserved byte-for-byte, the package file was present, menu routes were discovered, backups ignored, and a repeated install did not duplicate the layout import. Frontend TS/TSX syntax checks passed. This is not a full build of your latest actual project, a visual browser test or a live Render/Supabase integration test. The previous complete server implementation is reused, not rebuilt from an unseen repository. Check Vercel build logs and test a small purchase before trusting the linked economy.
