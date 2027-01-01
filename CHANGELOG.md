# Nova TV - Changelog

Parity rule (Marcelo, Dec 28, 2026): every surface stays on the same app
version, always. The web/PWA app lives on Firebase Hosting; the Android/Fire
APK and Linux AppImage are shells (carcasas) that load Nova live, so they run
the current app version automatically. Downloading a shell is optional. Each
release updates this changelog, the README current-version line and
`version.json` (`appVersion`) in the same pass. A new shell release is only
published when the shell itself changes (`shellVersion`).


## v1.7.113 — Retro kanto-origins-safe preset

- Marcelo approved after local ROM analysis: Kanto Origins is FireRed BPRE v0, 16MiB, FLASH1M/Flash128 with added RTC; Gary freeze is most likely expanded script/timing sensitivity, aggravated by running/turbo/transitions.
- Exact local-only detection: game code BPRE, header version 0, FLASH1M library, RTC library, exactly 16,777,216 bytes and valid logo/fixed byte. No ROM/BIOS included or uploaded.
- Forced safe runtime for that fingerprint: mGBA, Flash128/RTC core autodetection (libretro exposes no force option), HLE BIOS, frameskip 0, idle optimization Don't Remove, opposing directions off, turbo/fast-forward/rewind/shader/slow-motion/threads/WebGL2 off, vsync/audio sync on.
- Classic view, no frame/grading and sprite overlay off during events; manual Enhanced/sprite/pack changes are forced back while this ROM is open, without deleting the stored sprite or any save.
- Checkpoint protection: forced verified checkpoint rotation before manual/verify/exit/close/hide cloud writes and at most every 60 seconds on interval autosave, preserving distinct snapshots. Diagnostic explicitly shows preset/core/code/version/size/save/RTC/BIOS/timing/view/sprite/checkpoint policy.
- Novedades/advice in 26 languages; Diagnostic v1.7.113. No saves deleted.

## v1.7.112 — Retro Enhanced PC controls

- Marcelo Jan 1, 2027: Enhanced was automatic but could not be changed on PC, although iPhone allowed it yesterday.
- Cause/fix: overlay/menu were absolutely positioned inside the current fullscreen/EJS/Deck host and keyboard/gamepad navigation only cycled four action buttons, intercepting arrows before selects/sliders could change. Menu/overlay are now fixed, explicitly pointer/cursor/user-select enabled, inert/aria-hidden cleared, and wheel/touch/mouse events contained without preventing native controls.
- All Enhanced selects, sliders and buttons are reachable by mouse; Tab/Shift+Tab and Up/Down move focus, Left/Right keep native select/slider adjustment, Enter/Space activate buttons, Escape returns. Gamepad D-pad Up/Down moves through every control, Left/Right adjusts select/slider, A activates/cycles, B returns.
- Manual view/filter/frame/scale changes mark preset Custom; focused controls are not overwritten by sync; per-game localStorage persistence reports stored state internally. UI/Novedades in 26 languages; Diagnostic v1.7.112. No saves deleted.
- Own-sprite Enhanced editor/importer in same version: user-local PNG/JPEG/WebP only (SVG rejected), 2 MB file cap, magic-byte and MIME checks, 16–2048 px dimensions, decode + canvas re-encode to PNG max 1024 px stripping metadata/scripts, 1.9 MB stored-data cap, preview/name/dimensions, enable/position/size/opacity/flip/rotate/pixel-smooth editor, pointer-transparent overlay/frame, per-game local persistence and removal.
- Enhancement pack v3 exports/imports sprite metadata/settings only, never image data, code, URLs, ROM/BIOS or assets; nested metadata validation rejects data/image/model/code fields. Legal note in 26 languages: original/rights-owned images only, Nova includes no Nintendo/SuperDream assets and does not promise identifiable 3D.

## v1.7.111 — Adaptive Retro Enhanced

- Original web Enhanced layer adapting to detected game/system: Pokémon GBA/GBC and NES/SNES/Sega/N64/PSX/NDS visual presets, per-game persistence, Classic/Enhanced, HD/Vivid/CRT/Smooth/Sharp filters, Prisma/CRT/handheld/arcade frames, fit/pixel-perfect integer/fill scaling, brightness/contrast/saturation/hue/warmth color grading, scanlines and vignette.
- Enhancement packs upgraded to validated JSON v2 (v1 still accepted): enum/range checks, 64 KB cap, rejects code/HTML/URLs/assets/models/ROM/BIOS fields or values. No SuperDream code/assets/models and no Nintendo assets included.
- Fullscreen ☰ Save menu controls and diagnostic include preset/frame/scale/grade; UI/Novedades in 26 languages; Diagnostic v1.7.111. No saves deleted.

## v1.7.110 — Retro all-core profiles + Classic/Enhanced

- Marcelo approved hackrom compatibility profiles and SuperDream-like functions for every emulator, with bug fixes and no absolute promises. Inspected https://github.com/achimala/superdream: iOS emulator, Classic vs 3D Enhanced Emerald, graphics/model packs; platform MIT but enhancements/dependencies separate terms. No code, assets, models, ROMs or BIOS copied/included.
- Original web equivalent: per-system/per-game Safe/Balanced/Performance profiles persisted locally; local-only detection for GBA, GB/GBC, NES iNES mapper/battery, SNES header/checksum, Sega header/region and generic size/hash; core options for mGBA/Gambatte/Snes9x/FCEUmm/Genesis Plus GX/Mupen64Plus/PCSX-ReARMed/DeSmuME plus safe generic shader/rewind/fast-forward/vsync/thread defaults.
- Classic/Enhanced touch-menu controls in fullscreen overlay: Vivid/CRT/Smooth/Sharp filters, scanlines, screenshot PNG, copy diagnostic, import/export validated code-free JSON enhancement packs. Honest limit: Enhanced is visual filtering, not SuperDream iOS 3D world/model replacement.
- Bugs fixed during harness: unquoted N64 option keys with hyphens caused a whole inline-script syntax error; profile only existed for GBA; EJS options were empty for non-GBA; white-screen watchdog only ran for likely GBA hacks; diagnostic titles could contain raw whitespace. Now all cores inspect/profile/watchdog and titles are sanitized.
- News/UI labels in 26 languages; Diagnostic v1.7.110. No saves deleted. Shell v1.7.55 loads live.

## v1.7.109 — Retro GBA hackrom safe profile

- Marcelo Jan 1, 2027 2:48 AM: Kanto Origins freezes as soon as he reaches Gary's place; white screen if running. Question: can Nova run hackroms or is something extra needed?
- Answer implemented: EmulatorJS uses libretro mGBA, which can run GBA hackroms; Nova includes no ROM/BIOS and none is required. GBA boot now forces accuracy defaults via EJS_defaultOptions: mgba_frameskip=0, mgba_idle_optimization=Don't Remove, mgba_allow_opposing_directions=OFF, mgba_use_bios=OFF (HLE BIOS), mgba_skip_bios=ON, shader/rewind/fast-forward/slow-motion/threads disabled, vsync enabled, WebGL2 disabled. GBA EJS_biosUrl is cleared so a Sega/other BIOS selection cannot leak into GBA.
- Local-only ROM inspection before boot: header title/game code/version/size, Nintendo logo/fixed byte, save-library ID (FLASH1M=Flash128, FLASH512/FLASH=Flash64, SRAM, EEPROM), RTC ID, Pokémon base code and likely-hack flag. File is never uploaded. Diagnostic appends profile=... with save/RTC/header.
- Honest limit: libretro mGBA exposes no save-type or RTC force core option; Flash128/RTC are core autodetection, unlike desktop mGBA overrides. Wrong base ROM/revision or double patch remains a likely cause of script white screens.
- White-screen watchdog for likely GBA hacks: if canvas is >=92% white for 8s while frames advance, release all inputs, set watchdog=hack-white-screen and show localized advice to release run, walk slowly into the event, save before it, and verify base/patch. No automatic state load/delete; saves untouched.
- News/advice in 26 languages; Diagnostic v1.7.109. Shell v1.7.55 loads v1.7.109 live.

## v1.7.108 — Retro save protection / distinct checkpoint rescue

- Marcelo Jan 1, 2027 1:45 AM: current point is near the beginning; his real progress was level 17 with Bulbasaur heading to the Pokémon League/Gary. Read-only Firestore inventory (8 docs, 6 Kanto, all RASTATE 528,472 bytes): Actual Jan 1 1:43 AM, Recovery 1:40 AM, Checkpoint 2 1:32 AM, Checkpoint 1/Previous/Older identical Dec 31 8:51 PM. Actual/Recovery/Previous cluster similarity ~0.93-0.94; Checkpoint 2 only ~0.58-0.59 vs them. No cloud copy contains a level-17 party; Checkpoint 2 contains a Gen III flash save (player X, 0:02:25, no party), so it is a distinct early save, not proof of level-17 progress. Advanced Recovery from 1:26 AM was overwritten at 1:40 AM.
- Candidate selection: if Actual, Recovery and Previous form an early-game cluster and a same-lineage checkpoint within 7 days is very distinct (<0.75), that checkpoint is Recommended and loads first, with watchdog rollback if frozen.
- Immutable distinct snapshots: checkpoint/previous rotation is skipped when it would overwrite a very distinct snapshot (<0.90 similarity), preserving possible advanced progress.
- Every listed cloud copy now has a Download .state backup button. News/download label in 26 languages; Diagnostic v1.7.108.
- Harness with Marcelo's real state bytes: chain Checkpoint 2 -> Recovery -> Actual -> Checkpoint 1 -> Previous -> Older PASS; inline scripts syntax 0 errors.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.108 live.

## v1.7.107 — Retro Recovery selection + lineage metadata

- Marcelo Jan 1, 2027 1:38 AM: v1.7.106 returned him far back again. Cause: Recovery priority required Recovery.updatedAt > Previous.updatedAt, but Previous rotation date (1:30 AM) was newer than advanced Recovery (1:26 AM), while Previous content was the old Dec 31 9:17 PM point and Actual had been re-saved from it.
- Removed that timestamp comparison. Recovery now loads first when it is distinct from Actual (sample similarity <0.90), Actual is essentially Previous re-saved (>=0.88), all three share the same lineage, and progress timestamps are within 24 hours of each other. Watchdog rollback remains if Recovery is truly frozen; bounded chain, no loop, no saves deleted.
- Lineage metadata on new save writes and verified copies: progressAt, writtenAt, lineageId, sourceId, sourceProgressAt, derivedFromId, appVersion. Copies preserve progressAt/lineage and record derivation. Firestore rules updated and published to allow only these optional typed fields.
- Selector sorts and dates by progressAt (fallback updatedAt), marks the exact auto-load pick with ⭐ Recommended, and keeps the advanced-Recovery warning. News/recommended label in 26 languages; Diagnostic v1.7.107.
- Harness: Marcelo timestamps/similarities chain Recovery -> Actual -> Previous -> Older PASS; stale >24h and lineage-mismatch cases keep Actual first PASS; inline script syntax 0 errors.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.107 live.

## v1.7.106 — Retro anti-freeze watchdog + advanced-progress priority

- Marcelo Jan 1, 2027 1:30 AM: v1.7.105 returned him far back. Firestore then: Actual re-saved Jan 1 1:31 AM from old point, Previous rotation Jan 1 1:30 AM (content Dec 31 9:17 PM), Recovery Jan 1 1:26 AM, Older Dec 31 8:51 PM; all valid RASTATE 528,472 bytes. Similarities Actual/Previous ~0.93, Recovery/Actual ~0.775, Recovery/Previous ~0.771: Recovery is the distinct advanced Gary point, Actual/Previous are the old point.
- Candidate priority: if Recovery is newer than Previous, very different from Actual, and Actual is essentially Previous re-saved, Recovery loads first; otherwise Actual first, then Recovery/checkpoints/Previous/Older. Manual load uses selected copy first with the rest as bounded rollback chain and warns when not loading the recommended newest advanced copy.
- Anti-freeze watchdog after every verified load: core frame advance, canvas/state signature change, and real input are monitored; Actual overwrite is held until the point proves alive (guard-blocked writes go only to Recovery). If frames advance but 2+ inputs produce no screen change for 7s, or frames stall 8s, inputs are released and Nova rolls back once to the next candidate; no candidate repeats, no loop. Static waiting without input is not declared frozen.
- Verified rotating checkpoints: before Actual overwrite (throttled/recovered/manual), ckpt1 rotates to ckpt2 and existing Actual to ckpt1 with readback verification and original dates preserved; Previous rotation also preserves real date instead of falsifying rotation time. Selector labels Recovery/Checkpoint with dates and newest-advanced warning. Diagnostic v1.7.106 appends watchdog state/source/date.
- Honest limit: impossible to guarantee a game script never locks; this is prevention, detection, and automatic recovery to the most recent good checkpoint without deleting saves or returning far back blindly.
- News 26 languages; shell v1.7.55 loads v1.7.106 live.

## v1.7.105 — Retro running load + verified fallback chain

- Marcelo photo Jan 1, 2027 1:26 AM: Kanto Origins still frozen where Gary should appear/fight; Diagnostic v1.7.104 load-failed api-paused-sim=0.4913 before-sim=0.4913 src recovery, autosave blocked-guard. Sim unchanged proves pause-before-load did not apply; v1.7.103 running public load had reached 0.9930.
- Firestore Kanto copies all valid RASTATE 528,472 bytes: Recovery Jan 1 1:26 AM, Actual Dec 31 9:17 PM, Previous 9:16 PM, Older 8:51 PM. Recovery vs Actual similarity 0.7711; Actual vs Previous 0.9932. Recovery may itself be frozen scene, so it no longer wins by newest timestamp.
- Fix: ensure emulator running before load, wait frames, verify similarity; bounded methods public gm.loadState, FS /game.state + functions.loadState, FS game.state + functions.loadState, each once per candidate. Candidate chain Actual -> Previous -> Older -> Recovery last, only on verified failure. No saves deleted, no reload loop, inputs released, Diagnostic v1.7.105, news 26 languages.

## v1.7.104 — Retro correct-progress verified load

- Marcelo photo Jan 1, 2027 1:10 AM: load-failed rc=0 alternate-sim=0.9930 src recovery, autosave blocked-guard; emulator/save loaded but he was stuck again. Objective: correct latest progress, not stuck/older point.
- Internal functions.loadState("game.state") kept rc=0 even at frame 955; public gm.loadState(bytes) had applied (99.30% similar). 99.8% threshold too strict for a running GBA. Now load while paused, verify similarity to target vs before (>=98.5% or clear move toward target), release all stuck inputs, resume.
- Newest Actual/recovery wins; verified recovery promoted to Actual, old Actual rotates to Previous; Previous/recovery ID matching fixed; Recovery label; no saves deleted; one load per opening, no loop.
- News 26 languages; Diagnostic v1.7.104.

## v1.7.103 — Retro fullscreen cloud overlay

- Floating ☰ Save button and paused overlay inside fullscreen (native/Deck/TV/iPhone): Save and verify now + diagnostic visible without closing the game.
- Back to game resumes and re-enters fullscreen; Exit fullscreen only keeps game/session alive. Touch, remote long-Menu/Play-Pause/Back-long, gamepad Select+Start/Guide, keyboard F1/F9.
- Autoload/autosave hard guard unchanged; no load loop.

## v1.7.102 - Dec 31, 2026
- Retro: Marcelo's Deck photo showed cloud load rc=0 at frame 146 and autosave=no-cloud-core after exit. Load now waits for 600 core frames, then one verified alternate method only if rc=0; no reload loop. If load still fails, new progress saves to a separate recovery copy on exit/pause/manual verify without overwriting Actual. Added Save and verify now and a plain multiline diagnostic showing autosave/autoload toggles and latest cloud date. No saves deleted.

## v1.7.101 - Dec 31, 2026

- Retro autosave fix after Marcelo reported 11:13 PM EST: cloud save loads but stays at same point; progress is not autosaved. Root suspects in v1.7.100: every autosave called col.get() downloading ALL retroSaves docs (megabytes of stateB64) before writing - on iPhone that read can hang, retroAutoBusy stays true forever, and no write reaches Firestore (records showed no cloud write after 9:17 PM loop era). Also sampled hash could miss small progress, silent returns hid off/no-state/too-big/no-account, and interval skipped while menuMode.
- Fix: normal autosave = one blind set + readback verify (updatedAt/size/state length); rotation/recovery reads only candidate docs; brand-new unknown game does one full list read for cap. Full-state FNV hash, baseline hash after verified load + check 25s later, busy 45s timeout/retry, write 30s timeout, pending close/hide bytes written after current write, interval runs while playing even in menu mode, manual "Guardar en mi cuenta" forces same verified path even if autosave toggle off. Overwrite guard before verified load unchanged. Diagnostic v1.7.101 autosave=writing/ok time/unchanged/blocked-guard/off/no-state/no-account/busy/err code.
- Harness: simulated Firestore autosave wrote once with colGets=0, diag ok time; second unchanged interval did not rewrite (PASS). News 26 languages; no saves deleted; SRAM/NOVAMON untouched.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.101 live.

## v1.7.100 - Dec 31, 2026

- Retro latest-save investigation after Marcelo reported at 11:02 PM EST that the latest cloud save was not loading well. Firestore metadata (no content exposed, nothing deleted/overwritten): Kanto Origins latest normalized save updated 9:17:52 PM EST, Previous 9:16:33 PM, legacy 8:51:40 PM, all valid RASTATE 528,472 bytes; NO cloud write after 9:17 PM, i.e. none after the v1.7.99 loop fix Marcelo confirmed at 9:53 PM. Auto-load therefore still picks the 9:17 PM loop-era state over Previous/legacy.
- Code gaps found: the overwrite guard was only armed inside auto-load, so closing a game before the game-start hook/autoload resolved (or iOS pagehide) could autosave a title screen over the latest progress; autosave interval was 60s, so short sessions could end before any cloud write; diagnostic did not show which save/date loaded or whether autosave wrote/was blocked.
- Fix: guard armed at openRetro for cloud cores until no-save or verified load; autosave check every 20s, writes on change (15s minimum gap); Diagnostic v1.7.100 appends src/srcDate/autosave; save list labels as Current the exact copy auto-load will pick; manual recovery from Previous/Older force-rotates the old latest into Previous on the next write so no version is lost.
- Harness: picker with real timestamps picks the 9:17 PM latest over Previous/legacy (PASS); autosave blocked before load resolves, allowed after verified load (PASS); syntax 140 inline scripts, 0 errors. News in 26 languages; no saves deleted; SRAM/NOVAMON untouched.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.100 live.

## v1.7.99 - Dec 31, 2026

- Retro hard load guard after Marcelo reported iPhone still looped after v1.7.98 instructions. Non-cache cause found in code: when `load_state` returned rc!=1, v1.7.98 scheduled another real load call every 1s for up to 20s; each call can reset the game to the saved point even on rc!=1, so progress could not advance ("loading constantly"). No Firestore onSnapshot exists for retroSaves; list/auth/autosave hooks only refresh the list, but session-key guards alone did not stop the in-apply retry loop.
- Fix: window-level hard guard armed only by explicit openRetro() and disarmed only by explicit closeRetro(); one automatic cloud load per game opening, marked done synchronously before async Firestore reads. Autosave, save-list refresh, auth, pageshow/focus update checks, autoload toggle and repeated EJS_onGameStart hooks never re-arm or reload; they increment a blocked counter. Only ONE real load_state call per apply (waiting for core frames before the call remains); on rc!=1 it stops immediately, keeps the overwrite guard, and manual listed-version load remains an explicit user action.
- Diagnostic v1.7.99 appends applies/blocked/trigger/guard counters. Expected: applies=1, blocked>=0, guard=done; repeated hooks show blocked-reload with trigger name instead of reloading.
- Harness: syntax 139 inline scripts 0 errors; simulated game-start/auth/list/autosave/toggle/pageshow/focus hooks = exactly 1 load call, 8 blocked; explicit exit+reopen loads once more. No saves deleted; SRAM and NOVAMON untouched; news in 26 languages.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.99 live.

## v1.7.98 - Dec 31, 2026

- iPhone stale-page fix after Marcelo reported Retro still looped on iPhone after v1.7.97 and asked whether to wait. Live Firebase index/version were verified exactly v1.7.97 with `Cache-Control: no-cache, no-store, must-revalidate` for `/`, `/index.html`, `/version.json` and `/firebase-messaging-sw.js`; the push service worker has no fetch cache. An already-open/suspended iOS Safari/PWA page can still keep running old JS (BFCache/memory), and waiting does not update it.
- Root update-check defect: baked version was still 1.7.37 and the check read shell `version` (1.7.55) instead of `appVersion`, so it never forced an app refresh. v1.7.98 bakes 1.7.98, checks live `appVersion` on load, `pageshow` BFCache restore and return to foreground (throttled), clears only Cache Storage, updates service workers, and reloads once per new version with `?novaV=`; if a Retro game is running it defers behind an update button instead of interrupting play.
- No saves/data deleted: localStorage, IndexedDB, in-game SRAM and Firestore cloud saves are untouched. Retro diagnostic now shows v1.7.98. News in 26 languages; NOVAMON untouched.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.98 live.

## v1.7.97 - Dec 31, 2026

- Retro cloud-load loop fix after Marcelo confirmed v1.7.96 loaded the cloud save but kept reloading constantly and would not let him advance. Cause: no one-shot applied mark - repeated EmulatorJS game-start hooks (and duplicate auto-start timers) could schedule auto-load again after a successful apply.
- Auto-load is now marked attempted/applied per game session + game; after `load_state` rc=1 all retry timers stop, applying state clears, and repeated game-start/auth/list/autosave hooks return without re-applying. Duplicate auto-start no longer resets autosave hash/timing or stacks load timers.
- Autosave continues normally after the one load; explicit manual load from the save list still works; reopening the game starts a new session and loads the latest save once again.
- Harness: repeated hooks simulated, exactly one `loadState` application per session, second session loads once more; syntax 0 errors. No saves deleted; in-game SRAM and NOVAMON untouched; 26 languages.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.97 live.

## v1.7.96 - Dec 31, 2026

- Retro: auto-load now selects the latest valid cloud save for the opened game and applies it direct to the saved point, without title/Continue.
- Load uses the exact EmulatorJS `/game.state` + `load_state("game.state")` path and only succeeds on return code 1; removed similarity/hash false success.
- If the latest save cannot be applied, auto/manual cloud saving stays blocked to protect good progress; cloud versions are listed as Latest/Previous/Older with date and size for manual recovery.
- No saves deleted or overwritten during recovery; in-game SRAM and NOVAMON untouched; 26 languages.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.96 live.

## v1.7.95 - Dec 31, 2026
- Retro cloud auto-load root-cause fix after Marcelo confirmed the in-game (SRAM) save remained but the automatic cloud save did not load as before. Firestore records verified present/valid (GBA RASTATE, 528,472 bytes). Two defects: (1) v1.7.94 verification accepted "state hash changed" as success, but the game progressing on its own changes the hash, so a dropped early load was reported loaded and retries stopped, clearing the overwrite guard; (2) the v1.7.92 normalized save ID could shadow the pre-v1.7.92 legacy exact-name save with a newer title/early-game state written by autosave during the broken releases.
- Loading now waits until the core is running frames, applies via the low-level loader with absolute path and only succeeds on return code 1 (public-API fallback verified by sampled similarity to the target state), retrying up to 15s. Guard stays on after failure so autosave cannot overwrite the unapplied cloud save.
- Recovery: until this device verified-loads the legacy save once, the legacy exact-name save wins over the normalized doc; "(anterior)" recovery copy is preserved at least one hour instead of churning every autosave. Diagnostic shows source save id, return code, tries and frame. No saves deleted; SRAM untouched; NOVAMON untouched; 26 languages.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.95 live.

## v1.7.94 - Dec 31, 2026
- Retro auto-load regression fix after Marcelo reported the automatic save still did not load: v1.7.93 wrote the state to /game.state but called RetroArch with relative "game.state", so the core looked in its own working directory and rejected it. Loading again uses EmulatorJS public gameManager.loadState(bytes), with spaced retries and verification.
- Restored legacy/default EJS_gameID=1; the unique ID introduced in v1.7.93 separated existing browser SRAM/saves. One-time preference migration enables auto-load if the old opt-in OFF value remained in localStorage; later explicit OFF is respected.
- Diagnostic now records auto-check and found-applying stages before loaded/load-failed. No saves deleted; NOVAMON untouched; 26 languages.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.94 live.

## v1.7.93 - Dec 31, 2026
- Retro cloud-load deep fix after Marcelo reported no cloud game loaded: Firestore saves were verified present and valid RASTATE states, so loading now uses EmulatorJS load_state return code, retries up to 12s until the core accepts the state, and only reports success when verified (return code or changed running state).
- Autosave is blocked from overwriting a found cloud save until that save has actually loaded; unique EJS_gameID per core+game separates browser saves/states between games.
- Safe visible diagnostic in Retro (version, account OK/NO, save count, core/game, auto-load, last result/error code; no UID/email/state shown). No saves deleted; NOVAMON untouched; 26 languages.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.94 live.

## v1.7.92 - Dec 31, 2026
- Retro cloud-save fix after Marcelo reported cloud saves not loading: save list now refreshes after login and whenever the Retro panel opens, auto-load defaults on, the same game is recognized despite small file-name changes (legacy exact-name saves still found), choosing a save before opening the game queues it for game start, load retries while the core becomes ready, and failures show a message instead of failing silently.
- Existing cloud saves are protected: if auto-load is off, autosave will not overwrite the found cloud save; before any replacement the previous state is backed up as an "(anterior)" save when capacity allows. No saves deleted.
- Cloud systems remain NES, SNES, Genesis/Mega Drive, Master System, Game Gear, Game Boy/Color and GBA; other systems remain local/manual .state. NOVAMON untouched; nothing removed. 26 languages for new texts.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.92 live.

## v1.7.91 - Dec 31, 2026
- NOVAMON only: real functional businesses in all 8 regions - lab/observatory, Novamon shop, healing center, Prisma Guard HQ (bank + contracts), market, bakery, library/school, Prisma workshop/smith, inn, herb clinic, and port/airport/station by biome. Unique exterior sign boards, glowing icons, striped awnings, door props, regional architecture/materials (valley/coast/desert/snow/jungle/islands/under/origin all differ outside and inside), unique 3D interiors, staff NPCs by job, business hours, counter/services panel: buy/sell prisms, potions, herbs and materials, free healing, meals, rest, study, repair/recharge, bank deposit/withdraw/interest, contracts, travel/artifact/codex links, daily market deal. Sell prices below buy prices and daily limits prevent farming loops.
- Interior walking rebuilt after Marcelo's report: furniture hugs the walls with a clear center and door corridor, circle-vs-box collision with substeps and axis sliding, calmer interior speed, NPC spots never overlap furniture, gentle NPC push-out, companion follows only on free floor, clear spawn/exit, rescue only as last resort. Harness route test passed all 88 region/building combinations (spawn, door, furniture, NPC, simulated walking).
- Every building occupies real space: awning/props footprint row south of each building blocks walking/vehicles except the door path; dungeon entrances also occupy space. Regional exterior variants (crystal ridge, dormer, twin chimneys, banner poles) and material props per biome.
- Corrupted Novamon battles are unique: trait by species type/shape/region (fury, shield, roots, drain, storm, echo, veil, thorns), corrupted arena with primordial cracks/aura/red eyes/purification motes, own music per region, phases at 66%/33% HP with dialogue, purification bar and new Purify battle action using bond/artifact form - purified, never killed, may join the team; rewards, corruption log and purified-species records in history/Prismadex.
- Complex procedural dungeons: two entrances per region (abandoned building, tower, ruins, cave by biome), new random seed every entry so rooms, furniture, keys, puzzles, soft traps, secrets, trainers, chests and corrupted encounters move each visit; 3 floors x 3 rooms, key-locked stairs, corrupted guardian altar with valuable capture/purification, partial minimap of explored rooms, objective text, safe exit, once-per-day chest/secret/puzzle rewards and clear counts (no infinite duplication).
- Legendary captures are epic songs: one original epic theme per legendary/region with synthesized choir, brass answers, string pad and timpani, intensity rising as HP falls/purification rises/capture plays, fanfare on capture/purification, cinematic letterbox, golden rays and name banner; mute/volume respected.
- 26 languages for all new texts; transformable Prisma Artifact, districts/story, AAA layer, unique music, save (with nv91 extension preserved), Prismadex 80 and contained controls intact; nothing removed.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.91 live.

## v1.7.90 - Dec 31, 2026
- NOVAMON only: fixed players getting stuck inside houses with smaller feet collision, soft small-object collision, clear door corridor/route checks, safe spawn and automatic unstuck guidance to the nearest safe floor/waypoint.
- Transforming Prisma Artifact: tool and land explorer from the start; Ark for lakes/sea, Prisma Wing plane between regions and Prisma Ship spaceship to the first Luna Prisma route unlock through story/medals/existing vehicles. Existing Prisma vehicles are preserved.
- Expanded districts in all 8 regions: 12 marked points per region with contracts, resources, puzzles, trainers, secrets, collectibles and Prisma story progress; planet system prepared with Luna Prisma sanctuary/resource/guardian activities for future planets/regions.
- Save extension preserved through migration; unique interiors/interact-with-everything, AAA layer, unique music, Prismadex 80, NPCs/schedules, contained touch/gamepad/keyboard/remote controls and 26 languages intact; nothing removed.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.90 live.

## v1.7.89 - Dec 31, 2026
- NOVAMON only: house interiors rebuilt as a playable room filling the screen (photo fix from Marcelo's Deck/monitor: no diagonal beams, no giant yellow foreground wall, south wall reduced to a baseboard, side walls step down toward the camera, player/companion/NPCs/furniture on the floor, clear exit).
- Interact with everything inside: nearest-target A-button prompt with highlight ring for NPCs, bed/table/kitchen/books/plants/profession objects/chest/door; profession activity objects give a small once-per-day reward; existing loot/rest/heal/meal/books/shop/map actions preserved.
- Unique interiors, AAA layer, unique music, save, 8 regions, Prismadex 80, contained touch/gamepad/keyboard/remote controls and 26 languages intact; nothing removed.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.89 live.

## v1.7.88 - Dec 31, 2026
- NOVAMON only AAA layer: living walk/run/idle/talk/attack/hurt/evolution animation enrichment, weather/day-night grade with rain/snow/fog/storm, original WebAudio footsteps by surface, doors, grass/water, menu/confirm, capture, attack, heal, reward, evolution and species cries, plus ambient weather loop.
- Dialogue scenes with letterbox/camera focus and per-region mercy/bravery choices; cinematic battle impact rings/speed lines/hurt vignette; Prisma base upgrades, 24 collectible shards, daily reward/streak, bond progression, tutorial coach, premium UI and accessibility settings (SFX, shake, flashes, large text, high contrast).
- Save extension preserved through migration; 8 regions, Prismadex 80, NPCs/schedules, missions, vehicles, interiors/battle/team 3D, unique music, contained touch/gamepad/keyboard/remote controls and 26 languages intact; nothing removed.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.88 live.

## v1.7.87 - Dec 31, 2026
- NOVAMON only: fixed 3D house interiors feeling like walking on the roof. Cause: interior camera used non-inverted grid Z at y=7.4 above ceiling beams. Now floor/camera share grid X/Z, south wall is a low dollhouse cutaway, no beams cross the view, wall lamps sit on the north wall, and player/companion/NPCs/furniture stand on the floor with contact shadows; exit gap/mat/arrow clear at floor level.
- Unique interiors, contained controls, unique music, save, 8 regions, Prismadex 80, NPCs/schedules, missions, vehicles and 26 languages intact; nothing removed.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.87 live.

## v1.7.86 - Dec 31, 2026
- NOVAMON only: contained controls like Retro. Touch/joystick/D-pad/A/B/X/Y/L/R/Start/Select, keyboard, gamepad and TV remote stay inside NOVAMON; background is inert, focus is trapped, outside gamepad polling sees no pad, and Home/volume/channel/media keys cannot activate Nova options. Exit remains B/Volver by context; normal Nova controls restore on close.
- NOVAMON battles even more 3D: richer biome arena/runes/backdrop/light pillars, more detailed animated creatures, cinematic attack camera, Prisma beams, impact shockwave/burst and quality scaling.
- All 8 NOVAMON maps/regions and subzones get premium 3D dressing: biome props, backdrop landmarks, animated Prisma motes; interiors/team/Prismadex 3D kept.
- Unique original WebAudio music per region/map, interior, wild/trainer/boss/guardian/exam/legendary/tournament/corrupt battle, with smooth transitions and in-game volume +/-; mute setting respected.
- Save, Prismadex 80, NPCs/schedules, missions, vehicles and 26 languages intact; nothing removed.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.86 live.

## v1.7.85 - Dec 31, 2026
- NOVAMON only: real 3D unique house/building interiors with third-person camera, profession/region furniture, NPCs, collisions, clear exit and Auto/Low/Medium/High quality.
- NOVAMON battle in 3D: biome arena, animated player/rival creatures, Prisma attack effects and cinematic camera; team/Prismadex rotating 3D showcase with stats/evolution detail.
- NOVAMON GBA-style pad everywhere: joystick/D-pad, A/B/X/Y, L/R, Start/Select for touch, gamepad, keyboard and TV remote; opposite directions cancel and inputs release on blur/hide/pagehide.
- Save, 8 regions, Prismadex 80, NPCs/schedules, missions, vehicles and 26 languages intact; nothing removed.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.85 live.

## v1.7.84 - Dec 31, 2026
- NOVAMON polish from approved visual design: analog touch joystick,
  gamepad/keyboard/TV-remote movement merged without overwriting each
  other, running, smooth third-person camera with pitch/zoom, minimap,
  richer quality-scaled 3D world, unique house exteriors.
- Unique interiors for every enterable house/building by region,
  occupant and profession: distinct palette/layout/furniture/activity,
  clear exit, NPC schedules/missions/save preserved.
- 8 regions, Prismadex 80, NPCs, vehicles and 26 languages intact.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.84 live.

## v1.7.83 - Dec 31, 2026
- Retro touch D-pad fix (iPhone/GBA hackrom freeze): GB/GBA now uses
  dominant-axis single cardinal direction like real hardware; opposite
  directions are never sent together (most recently touched wins);
  whole D-pad surface including center/corners receives touches;
  global pointerup/pointercancel cleanup plus release-all on blur,
  visibility hidden and pagehide so no button stays stuck.
- No buttons (X/Y kept), layout or content removed/changed. 26 languages.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.83 live.

## v1.7.82 - Dec 28, 2026
- Universal TV remote support: Nova detects and adapts to Samsung, Fire TV,
  LG, Sony, Roku, Android/Google TV, Apple TV, Vizio, Hisense, TCL, Philips,
  Panasonic, Sharp, Toshiba, Insignia, Element, Westinghouse, JVC, RCA, onn
  and gamepads. Visible Back/Home on every screen, no dead ends.
- Only remote compatibility added; no content changed. 26 languages.
- Shell downloads unchanged: shell v1.7.55 loads v1.7.82 live.

## v1.7.78-v1.7.81 - Dec 28, 2026
- Samsung TV remote fixes: RETURN/EXIT back navigation, home focus freeze,
  Retro D-pad down into system/BIOS/game controls, full-app remote audit.

## v1.7.77 - Dec 27, 2026
- NOVAMON 3D Costa fix: colors, visible walking character, mobile HUD.

## v1.7.76 - Dec 27, 2026
- NOVAMON real playable 3D WebGL world, 2.5D toggle kept.

## v1.7.75 - Dec 27, 2026
- NOVAMON regions enlarged 64x44, subzones, trainers, chests, daily tasks.

## v1.7.74 - Dec 27, 2026
- NOVAMON Prisma FX lighting, biome particles, graphics quality setting.

## v1.7.73 - Dec 26, 2026
- Family modes: Modo Abuela, voice help, Iglesia en casa, reminders,
  Necesito ayuda, radio, weather, Bible trivia/memory, Salud simple.
- All modes in 26 languages, nothing removed.

## v1.7.55 - Dec 21, 2026 (current shell)
- Android/Fire/Linux shell loads Nova live and self-updates; TV black-screen
  fix. Install once, then automatic app updates.
