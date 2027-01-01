# Nova TV

Free, legal live TV channels, movies and anime in your browser - 26 languages.
Works on Android, iPhone, Linux, computer and TV. Installable as a PWA - tap "Install app" (also on the login screen) to choose the web app, the Android APK or the Linux AppImage.

**Current app version: v1.7.113** (live on Firebase Hosting; every surface below runs this same version)

Watch: https://nova-tv-a7af8.web.app/

📺 Enlace corto para TV: https://is.gd/novatvapp2

## Downloads (shell v1.7.55 - loads the live app, currently v1.7.113)

- Android / Fire TV APK: https://github.com/xatusbetazx17/nova-tv/releases/download/v1.7.55/Nova-TV-1.7.55.apk
- Linux AppImage: https://github.com/xatusbetazx17/nova-tv/releases/download/v1.7.55/Nova-TV-1.7.55-x86_64.AppImage

The downloads are shells (carcasas): since shell v1.7.55 they load Nova TV live from the web, so an installed APK/AppImage automatically runs the current app version (v1.7.113 today) without reinstalling. Downloading is optional - the web/PWA version is the same app. A new shell download is only needed when the shell itself changes; the app version, this README, `version.json` and the release notes are kept in parity on every release (see CHANGELOG.md).

The same account works on web, Android and Linux. New accounts are activated
by the administrator after registration.

New in v1.7.113: Retro preset kanto-origins-safe auto-detected only for BPRE v0 + FLASH1M/RTC + exactly 16MiB + valid header: mGBA Flash128/RTC autodetection, HLE BIOS, frameskip 0, idle off, turbo/rewind/shader/slow-motion/threads off, Classic view with sprite overlay off during events, vsync/audio sync, forced checkpoint rotation before manual/exit writes and at most every 60s on interval autosave, explicit diagnostic. No ROM included; no saves deleted. Previous v1.7.112: Retro Enhanced PC controls fixed - fixed clickable ☰ overlay in native fullscreen/Deck/TV/iPhone hosts, explicit pointer/cursor/user-select, all selects/sliders/buttons reachable by mouse, Tab/arrow keyboard with native select/slider adjustment, and gamepad D-pad up/down focus plus left/right adjust/A activate/B back; manual changes mark preset Custom and persist per game. Diagnostic v1.7.112. Own-sprite editor/importer: local PNG/JPEG/WebP only, magic-byte/type/size/dimension validation, canvas re-encode to PNG stripping metadata, preview, position/size/opacity/flip/rotate/rendering editor, per-game local overlay persistence, metadata-only pack v3 export/import; no code/URL/ROM/BIOS/Nintendo/SuperDream assets and no identifiable-3D promise. No saves deleted. Previous v1.7.111: adaptive Retro Enhanced presets/frames/pixel-perfect/color grading. Previous v1.7.110: Retro all-core compatibility profiles + original Classic/Enhanced layer inspired only by SuperDream feature ideas (no code/assets/models/ROM/BIOS copied): local header/save/RTC detection for GBA/GB/NES/SNES/Sega and generic cores, Safe/Balanced/Performance per-game profiles persisted locally, Classic/Enhanced filters (Vivid/CRT/Smooth/Sharp), validated code-free JSON enhancement pack import/export, screenshot, copy diagnostic, white-screen watchdog for every core. Honest limit: web Nova cannot run SuperDream iOS 3D graphics packs/models; Enhanced is visual filtering, not 3D replacement. Diagnostic v1.7.110. Previous v1.7.109: Retro GBA hackrom safe profile - EmulatorJS/libretro mGBA can run hackroms and no ROM/BIOS is included; GBA now boots with accuracy defaults (frameskip 0, idle-loop removal off, opposing directions off, shader/rewind/fast-forward/slow-motion/threads off, vsync on, HLE BIOS via mgba_use_bios OFF), local-only header/save-library/RTC detection in Diagnostic (Flash128/RTC/header/base-patch check), and a white-screen watchdog that releases stuck inputs and advises walking into script events. Libretro mGBA exposes no save-type/RTC force option, so Flash/RTC remain core autodetection. No saves deleted. Diagnostic v1.7.109. Previous v1.7.108: Retro save protection - a very distinct checkpoint is Recommended/loads first if Current, Recovery and Previous all fell back to an early-game cluster; distinct checkpoint/previous snapshots are immutable during rotation; every cloud copy can be downloaded as a .state backup. Diagnostic v1.7.108. Previous v1.7.107: Retro Recovery selection fixed - removed Recovery.updatedAt > Previous.updatedAt comparison that sent Marcelo far back when Previous had a newer rotation date; a distinct Recovery with Actual approximately Previous, same lineage and progress timestamps within 24 hours is marked Recommended and loads first, watchdog still rolls back if frozen. Save writes/copies now carry progressAt/writtenAt/lineageId/sourceId/sourceProgressAt/derivedFromId/appVersion metadata (Firestore rules published), selector sorts/labels by progress date. No saves deleted. Diagnostic v1.7.107. Previous v1.7.106: Retro anti-freeze system - if Recovery is newer than Previous, very different from Actual, and Actual is essentially Previous re-saved from an old point, Recovery (advanced progress) loads first instead of sending Marcelo far back; watchdog checks core frames, canvas/state signature and real input after load, holds Actual overwrite until the point proves alive, and rolls back once per candidate to the next checkpoint if frames run but input produces no screen change or frames stall. Verified rotating checkpoints ckpt1/ckpt2 are written before Actual overwrite with real dates preserved; selector labels Recovery/checkpoints with dates and newest-advanced warning. Honest limit: no wrapper can prove a game script never locks; this is prevention + automatic recovery, no loop, no saves deleted. Diagnostic v1.7.106. Previous v1.7.105: Retro running-load fix - Marcelo photo Jan 1 1:26 AM showed load-failed api-paused-sim=0.4913 before-sim=0.4913, proving v1.7.104 pause-before-load never applied the state (v1.7.103 running public load had reached 0.9930). Now load while running and verify after frames; bounded methods public API, FS /game.state, FS game.state, each once. Candidate chain Actual, Previous, Older, Recovery last because Recovery can be the frozen Gary scene captured from failed sessions. No saves deleted; no loop; Diagnostic v1.7.105. Previous v1.7.104: Retro correct-progress load - newest Actual/recovery wins so Marcelo stays at his correct latest progress, not an older point; public EmulatorJS loadState while paused with similarity verification (99.8% running threshold rejected a real 99.30% load), stuck inputs released, verified recovery promoted to Actual with old Actual rotated to Previous, Previous/recovery ID matching fixed, Recovery label in list, Diagnostic v1.7.104. No saves deleted; no loop. Previous v1.7.101: Retro cloud autosave verified write - normal autosave no longer downloads every cloud save on every write (megabytes of stateB64 that could hang on iPhone and leave busy stuck with no progress reaching Firestore); one blind set + readback verify of timestamp/size, full-state hash, baseline after verified load, busy timeout/retry, pending close/hide write, manual Guardar en mi cuenta forces the same verified path, Diagnostic v1.7.101 shows writing/ok time/unchanged/blocked-guard/off/no-state/err code. Previous v1.7.100: Retro latest-cloud-save protection - the overwrite guard is armed the moment a cloud-core game opens (before the game-start hook/autoload resolves), so closing quickly or iOS pagehide can never autosave a title screen over the latest cloud progress; autosave checks every 20s and writes on change; Diagnostic v1.7.101 shows the loaded save source/date and autosave status (ok time / blocked-guard / err); the save list marks as Current the exact copy auto-load will pick, and manually recovering Previous/Older rotates the old latest into Previous on the next write so nothing is lost. No saves deleted; SRAM/NOVAMON untouched. Previous v1.7.99: Retro hard load guard - one automatic cloud load per explicit game opening and one real load_state application only (v1.7.98 retried every second for 20s on rc!=1, resetting progress to the saved point on iPhone); autosave/list/auth/pageshow/focus/toggle/repeated game-start hooks are counted as blocked in Diagnostic v1.7.99 (applies/blocked/trigger/guard) and never reload. No saves deleted; SRAM/NOVAMON untouched. Previous v1.7.98: iOS safe update - if Safari/PWA restores a suspended old Nova page (BFCache) still running pre-v1.7.97 Retro code, Nova now checks live appVersion on load/pageshow/return to foreground and reloads once with a cache-busting version parameter, clearing only Cache Storage and updating the push service worker; it never deletes localStorage, IndexedDB, SRAM or cloud saves, and defers with an update button while a Retro game is running. Retro diagnostic now shows v1.7.99 so Marcelo can confirm the iPhone is really on the new code. Firebase headers already send no-store for /, /index.html, /version.json and the service worker; waiting alone does not update an already-running iOS page. Previous v1.7.97: Retro cloud-load loop fixed - the latest cloud save is applied only once per game session (marked after load_state rc=1, retry timers/listeners stopped), so repeated game-start/auth/list/autosave hooks cannot reload it constantly and block progress; autosave continues normally and manual load from the list still works. No saves deleted; SRAM and NOVAMON untouched. Previous v1.7.96: Retro latest-cloud-save direct auto-load - opening a cloud-core game selects the newest valid cloud save for that game and applies it through the exact EmulatorJS /game.state path, reporting success only on load_state return code 1 (no similarity/hash false success), jumping straight to the saved point without title/Continue; if applying fails, auto/manual cloud save stays blocked so good progress is not overwritten, and every cloud version is listed with Latest/Previous/Older, date and size for manual recovery. No saves deleted; in-game SRAM untouched; NOVAMON untouched. Previous v1.7.94: official EmulatorJS loader, legacy browser-save ID restored, one-time auto-load migration. Cloud systems remain NES, SNES, Genesis/Mega Drive, Master System, Game Gear, Game Boy/Color and GBA; other systems stay local/manual .state. NOVAMON untouched; nothing removed. Shell downloads unchanged: shell v1.7.55 loads v1.7.101 live.

New in v1.7.91: NOVAMON real businesses in every region (Novamon shop, healing center, Prisma workshop, market, bakery, library/school, herb clinic, inn, Prisma Guard HQ with bank/contracts, port/airport/station by biome, lab/observatory) with unique signs, awnings, regional architecture, unique 3D interiors, staff NPCs, hours and balanced services; interior walking rebuilt (furniture hugs walls, clear center/door corridor, circle collision with sliding, calmer speed, NPC/companion never trap you); buildings/dungeon entrances occupy real map space with footprint collision; corrupted Novamon battles unique by species/region with arena, aura, phases, purification bar and Purify action (never killed), records/rewards; complex procedural dungeons (abandoned buildings/towers/ruins/caves) with a new random seed every entry - rooms, keys, puzzles, soft traps, secrets, trainers, chests and corrupted guardian change each visit, partial minimap, safe exit, anti-farm limits; every legendary has its own epic battle song (original synthesized choir/orchestra, intensity by HP/purification/capture, fanfare, cinematic rays/banner). 26 languages; transformable artifact, districts/story, AAA layer, save and Prismadex 80 intact; nothing removed. Shell downloads unchanged: shell v1.7.55 loads v1.7.101 live.

New in v1.7.90: NOVAMON playable-room interiors filling the screen with no beams/giant wall, and interact-with-everything A-button prompt for people, furniture, profession objects, chest and door. Shell downloads unchanged: shell v1.7.55 loads v1.7.101 live.

New in v1.7.88: NOVAMON AAA layer - living walk/run/idle/talk/attack/hurt/evolution animation, weather/day-night with footstep/door/grass/water/menu/capture/attack/heal sounds and original cries, dialogue scenes with camera/choices, cinematic battle overlay, Prisma base, collectibles, daily reward, tutorial, premium UI/accessibility. NOVAMON only; save, 8 regions, Prismadex 80, contained controls and 26 languages intact; nothing removed. Shell downloads unchanged: shell v1.7.55 loads v1.7.101 live.

New in v1.7.85: NOVAMON full 3D - unique 3D house interiors, 3D battle arena/creatures, team/Prismadex rotating 3D showcase, and its own GBA-style pad (D-pad, A/B/X/Y, L/R, Start/Select) for touch, gamepad, keyboard and TV remote. Save, 8 regions, Prismadex 80, NPCs and missions intact; nothing removed, 26 languages. Shell downloads unchanged: shell v1.7.55 loads v1.7.101 live.

New in v1.7.87: NOVAMON house interiors fixed - floor-level interior camera, cutaway south wall, no beams blocking view, feet/shadows on floor; no more roof-walking feel. Unique interiors, contained controls, music, save, Prismadex 80 and 26 languages intact; nothing removed. Shell downloads unchanged: shell v1.7.55 loads v1.7.101 live.

New in v1.7.86: NOVAMON contained like Retro - touch, keyboard, gamepad and TV remote stay inside the game without activating Nova options; battles even more 3D, all 8 maps premium 3D finish, and unique music per map, interior and battle type. Save, Prismadex 80, NPCs and missions intact; nothing removed, 26 languages. Shell downloads unchanged: shell v1.7.55 loads v1.7.101 live.

New in v1.7.84: NOVAMON polish - smooth analog movement with touch joystick/gamepad/keyboard/TV remote, running, third-person camera zoom, minimap, richer 3D world, and unique interiors in every house by region/profession. Save, 8 regions, Prismadex 80, NPCs and missions intact; nothing removed, 26 languages. Shell downloads unchanged: shell v1.7.55 loads v1.7.101 live.

New in v1.7.83: Retro touch D-pad fix - GB/GBA moves in one cardinal direction like real hardware (no diagonals/opposite directions freezing hackrom characters), the whole D-pad surface receives touches, and no button stays stuck when lifting a finger or switching apps. No buttons/content removed, 26 languages. Shell downloads unchanged: shell v1.7.55 loads v1.7.101 live.

New in v1.7.82: universal TV remote support - Nova detects and adapts to Samsung, Fire TV, LG, Sony, Roku, Android/Google TV, Apple TV, Vizio, Hisense, TCL, Philips, Panasonic, Sharp, Toshiba, Insignia, Element, Westinghouse, JVC, RCA, onn and gamepads, with a visible Back/Home control on every screen so nobody gets trapped, in all 26 languages. Only remote compatibility was added; no content changed. (v1.7.78-v1.7.81 fixed Samsung RETURN/focus/Retro D-pad navigation.)

New in v1.7.77: NOVAMON 3D Costa fix - colors, visible walking character, legible mission HUD on mobile, 26 languages.

New in v1.7.76: NOVAMON real playable 3D WebGL world (third-person, same maps/saves), 2.5D toggle kept, 26 languages.

New in v1.7.75: NOVAMON regions enlarged to 64x44 with subzones, trainers, chests, daily resources/tasks, 26 languages.

New in v1.7.74: NOVAMON Prisma FX cinematic lighting, biome particles, graphics quality setting, 26 languages.

New in v1.7.73: family modes - Modo Abuela (Grandma Mode), voice help, Iglesia en casa (Church at Home), family reminders, Necesito ayuda, radio, weather, Bible trivia/memory, Salud simple - each explaining what it is for, in all 26 languages, nothing removed.

New in v1.5.5: PayPal payments now go to the PayPal Business account colladomarcelo11@gmail.com (God First Deals) everywhere in the app - displayed email, copy button and checkout, all plans, all 26 languages. Checkout is now an automatic PayPal subscription (renews itself each period, cancel anytime in PayPal) with the Nova uid attached; auto-renew note in all 26 languages. Free IPN webhook for fully automatic activation prepared in tools/paypal-ipn-worker.js (not deployed yet; activation stays Ya pague -> Admin until then). Admin/Firebase account unchanged.

New in v1.5.4: iPhone mode, auto-detected in any iOS browser (Safari, Chrome, Firefox, Edge - all WebKit) on iPhone/iPod only; Android, desktop, TV and Steam Deck unchanged. Big touch targets, one-row scrollable header, sticky search, bottom thumb navigation (Home, Categories, Search, Favorites, Retro), safe-area padding and no input zoom. Retro fills the whole screen as a fixed layer (iPhone has no element fullscreen) with oversized EmulatorJS touch controls, no page scroll/pinch while playing and a floating Close button; landscape plays best. Strings in all 26 languages.

New in v1.5.3: Mana games in Games - catalog card for Mana's official page (all their games) plus Butterfingers, Every Last Grain, Tornado Watch, Big Ice, Pawn It! and Hairy Guy as text-only official links (horror titles not listed as cards; kids profile sees Games). Steam Deck fix: Drink the Ocean and Mana games now open INSIDE Nova in Deck mode (before they opened in the system browser, outside Steam Input, so Deck controls did nothing). They are keyboard+mouse games with no built-in controller support, so Nova translates the gamepad to keyboard/mouse (left stick WASD, right stick look, A jump/click, B Esc, X E, Y F, R2 mouse hold, L2 Shift, Start Enter, D-pad arrows; trackpads work as mouse). Honest limit: translation, not native support. Normal Linux unchanged. Notes in all 26 languages.

New in v1.5.2: controller volume and channel are now separate buttons so volume never changes the channel by accident: L1/R1 = previous/next channel only, L2/R2 = volume down/up only (hold to repeat, on-screen % shown), right stick up/down = volume. In the player D-pad Left/Right = volume and Up/Down = channel (movies keep Left/Right seek). Keyboard Volume keys and +/- also work. New config option: hide or show the top bar in Steam Deck fullscreen (persisted, hide by default; in show mode it auto-hides after ~3s like the player/volume bar and reappears on mouse move, touch, key or gamepad activity). Notes in all 26 languages.

New in v1.5.1: Steam Deck / Big Picture mode. Add the Linux AppImage to Steam as a non-Steam game and launch it in Game Mode: Nova TV detects Gamescope/Steam Deck (or --deck in Steam launch options), starts fullscreen with TV mode, and Ampliar/Retro fullscreen fills the screen inside the app without a second Gamescope fullscreen. Emulator controls work as before; Retro games auto-fill on start in Deck mode. Normal Linux desktop launches are unchanged (windowed, no Deck mode) unless you tap the Steam Deck button. Note in all 26 languages.

New in v1.5.0: Steam Deck Short dramas no longer go black when touching pause/play/minimize inside the drama. Nova control bar/wake strip no longer overlays the drama controls, auto-hide is inert while a drama is open, picture-in-picture is not delegated to the drama iframe (use Nova Ampliar for fullscreen), and the iframe surface is repainted after inner-player interactions and fullscreen changes.

New in v1.4.7: Short dramas now has an intuitive control bar like channels: mute, volume −/slider/+ with %, sleep timer (with countdown) and a direct Favorites button. Honest limit in all 26 languages: the slider/timer control Nova TV; inside an external drama app, volume is controlled by your phone/TV buttons and that app, and the timer cannot close the external app.

New in v1.4.6: PineDrama (TikTok's official short-drama app, 18+) added first in Short dramas as a text-only shortcut to its official page https://shortdrama.tiktok.com to download it; it opens outside Nova TV, no episodes or logo embedded/copied. Every drama card can be starred ☆ into Favorites and opened directly from there, faster; the Short dramas note now says so. Kids profile excluded. Description and favorites note in all 26 languages.

New in v1.4.5: Drink the Ocean added to Games as a text-only shortcut to the official free browser game at https://mana.gs/game/drink-the-ocean (drink the ocean with a straw, sell treasures and buy bigger straws; 1-4 players, best in a desktop/PC browser). It opens outside Nova TV; no game or logo is embedded or copied. Description in all 26 languages.

New in v1.4.4: the Retro panel now clearly states which systems save to the cloud (only NES, SNES, Genesis/Mega Drive, Master System, Game Gear, Game Boy/Color and GBA, saved to your account) and that every other system saves only on the device or with a manual .state file, in all 26 languages.

New in v1.4.2: a Short dramas section (DramaBox, ReelShort, ShortMax, GoodShort, DramaWave and My Drama) with text-only shortcuts to each official site/app; episodes open outside Nova TV with your own account, some free and others coins/subscription on that service; favoritable, kids profile excluded, 26 languages.

New in v1.4.1: Retro adds Atari 2600, Atari 7800, ColecoVision, Atari
Lynx, Virtual Boy, Atari Jaguar, Nintendo DS and Sega Saturn (bring your
own legally owned game; Nova TV provides no games or ROM links; kids
profile excluded). An honest power note in the Retro panel says light
systems run well on Fire Stick, Nintendo 64/PS1/DS/Jaguar/Saturn want a
PC or powerful Android box like NVIDIA Shield (~$200-250) and may run
slow on Fire Stick, and Wii, GameCube, PSP, Dreamcast and PS2 onward are
NOT included and do not run well in a browser. New systems save locally
or with a manual .state file. All in 26 languages.

Includes free legal channels by country (Dominican Republic first, plus
Puerto Rico, Mexico, Spain, Colombia, Argentina and more), international
channels (DW, RTVE 24h, ABC News, Al Jazeera, TRT World, Bloomberg,
Red Bull TV, NASA TV, Arirang), free public-domain movies, an Anime
category, an "Apps" section with shortcuts that open the official
apps/websites of third-party services (YouTube, Netflix, Prime Video,
Disney+, Max, Hulu, Pluto TV, Tubi, Spotify, Twitch, Crunchyroll, Telemundo, Directos TV México by Teleame;
you sign in with your own account - Nova TV is not affiliated with
them), search and favorites. The country/movie lists update
automatically from channels.json in this repo.

"My list" accepts your own M3U playlists (download/import .m3u files,
update from its URL, check which channels still work and delete the
unavailable ones; free channels always stay). Content you add yourself
is your responsibility.

New in v1.1.4: a sleep timer (15-120 minutes, with countdown and a
good-night screen), a verse of the day card (Reina-Valera 1909 /
King James), and a weather card for your region (approximate
location by connection, or exact location only if you tap the
button; °C/°F). The verse/weather cards can be hidden.

New in v1.1.5: a "Películas gratis" section with shortcuts to legal
free movie services (ViX, Canela TV, Tubi, Pluto TV, Plex, YouTube
Movies, Prime Video Freevee, The Roku Channel, Fandango at Home and
Internet Archive; availability varies by country), and you can now
add your own websites to "My list" (name + address, synced to your
account).

New in v1.1.6: pricing and PayPal payment on the end-of-trial
screen ($4.99/month, $12.99/3 months, $39.99/year; the channels
are free - you pay for the app and support), plus a small price
line on the login screen. Nova TV is family-safe:
no adult section, only free legal channels and official services.

New in v1.1.8: selectable payment plans with the PayPal amount
pre-filled and WhatsApp support on the payment screen; new
official-link sections Series, Audiobooks, Books and Podcasts
(legal services only, availability varies by country); profile
customization (avatar and color picker, kids profile, language
per profile, "Who's watching?" screen); referrals (invite link,
7 free days when your guest pays) and a "Ya pagué" payment
notice so activation is faster. Family-safe, no adult section.

New in v1.1.8: voice control in all 26 interface languages (say a
channel, category or command like pause, fullscreen or volume up;
works where the browser supports speech recognition), plus an
optional AI assistant that uses the client's own API key (Gemini,
OpenAI, Claude, DeepSeek, Groq, Mistral or OpenRouter) for natural
requests by voice or text. The key stays on the client's device.
Without a key, basic voice/text commands are free.

New in v1.1.15: stronger Retro fullscreen guard for Steam Deck
browser + dock controllers: if fullscreen drops right after a
Start/Select press (e.g. Steam Input sending Escape for Start),
the game automatically re-enters fullscreen; a plain keyboard Esc
still exits. The Retro panel now shows a diagnostic line with the
last controller button and last key received, in 26 languages.

New in v1.1.14: Retro fullscreen no longer shrinks/exits when
pressing Start or Select (Steam Deck web browser): fullscreen sizing
is forced to the full screen, the hold-to-exit hint renders inside
the fullscreen element, and if fullscreen drops while Select/Start
is held (tap or hold under 2s) the game re-enters fullscreen. A
plain Esc exit is respected; holding Select+Start 2s still exits.
Retro save states can sync to your account for small consoles
(NES, SNES, Genesis, Master System, Game Gear, GB/GBC, GBA;
max 10 saves, 700KB each) and every system can download/upload a
.state file manually (N64/PS1 are local/manual only). ROMs are
never uploaded. Cloud saves need the updated Firestore rules
(firestore.rules.txt) published in the Firebase console.

New in v1.1.13: exiting a Retro game with the controller now
requires HOLDING Select+Start for 2 seconds (with an on-screen
"keep holding to exit" hint), so quick Select/Start taps reach the
game normally - many games open their save/menu screens with those
buttons. The Close game button still exits instantly.

New in v1.1.12: Retro controller fixes - a controller connected before
the app opens (e.g. via a dock on Steam Deck) is now detected and
assigned to player 1, the Retro panel shows the detected controller,
and while a game is running app navigation/scroll are fully suspended
(only holding Select+Start 2s exits). Bottom game menu: save/load, cheats,
settings, fullscreen. Retro, cloud gaming and gamepad as in v1.1.10:
a "🕹️ Retro" section
with a bring-your-own-game emulator (EmulatorJS; Nova TV provides no
games - use only games you legally own; your file stays on your device),
paid cloud-gaming official links in Games (Boosteroid, NVIDIA GeForce
NOW, Xbox Cloud Gaming, PlayStation Plus, Amazon Luna, Shadow PC - you
pay on their official page with your own account), and full gamepad
support (D-pad/stick navigate, A = OK, B = Back, X = favorite,
Y = guide, L/R = channel prev/next, Start = play/pause; in Retro games
the controller belongs to the game, hold Select+Start 2s to exit).

New in v1.2.0: QR share code (downloadable PNG), admin announcement banner, expiry reminder with renew button, 3-device limit per account (self-service removal, admin reset), 4 themes (dark/light/night blue/green), optional parental PIN to leave the kids profile, real now/next program guide for channels with public listings (epg.json, updated daily by GitHub Actions; title/times only), and an affiliate-links framework for Apps/services (empty by default, admin-configured, disclosed in-app). All in 26 languages.

New in v1.3.0: TV-mode interface reorganized like a classic TV guide - top Buscar/Categorías/País bar, featured hero with Ver ahora, large bottom tile menu (Películas, Series, Canales TV, Radio, Mi lista, Fe, Configuración), and a channel browser with a numbered list on the left (number, favorite star, logo, country prefix) and the preview player on the right with channel number/name, favorite toggle and Programación (now/next EPG where available). Presentation only: all existing sections, accounts, pricing and features are unchanged, and the phone/PC layout is unchanged. All in 26 languages.

New in v1.3.3: second fullscreen black-screen fix for Steam Deck (fullscreen player no longer clipped by the TV preview slot/radius/shadow; TV Ampliar buttons request fullscreen directly instead of chaining through a hidden button; entering fullscreen no longer moves hidden dialogs or focuses the Retro game when not playing, and playback resumes if the transition paused it; Linux AppImage window follows HTML fullscreen). Previous v1.3.2: fullscreen black-screen fix (player fills the whole screen incl. Steam Deck 16:10; sleep-timer dialogs now show inside fullscreen instead of an invisible/black screen; countdown no longer mutates outside-fullscreen DOM twice a second). Previous v1.3.1: intuitive Categories menu on PC, phone and TV - tap "Categorías" to see every category/section in one clear grid with icon, name and count (countries with flags), current category highlighted. D-pad/gamepad navigable on TV, touch/mouse on phone/PC, Back/close returns focus; kids profile only sees its allowed categories. Everything else is unchanged. All in 26 languages.

New in v1.3.4: volume control - a volume slider with mute/unmute in
both the normal player and TV mode, sound on by default when a
channel starts, a settings checkbox in the profile modal to turn
"Sound on at start" on or off, and a tap/OK-to-enable-sound fallback
if the browser blocks autoplay with sound. All in 26 languages.
Everything else is unchanged.

New in v1.3.9: TV Garden (now Famelack) added as an external website shortcut in Apps (opens https://tv.garden, their own site, outside Nova TV; no streams are embedded in Nova TV and no logos are copied). Favoritable, excluded from the kids profile. All in 26 languages. Previous v1.3.8: Directos TV México by Teleame added as an external website shortcut in Apps (opens https://directostv.teleame.com/mexico, Teleame's own site, outside Nova TV; no streams are embedded in Nova TV and no logos are copied). Favoritable, excluded from the kids profile. All in 26 languages. Previous v1.3.7: Telemundo added as an official-link shortcut in Apps and Series (opens telemundo.com, the official site/app, with your own account; no live stream is embedded in Nova TV). Excluded from the kids profile. All in 26 languages. Previous v1.3.6: Browser section (separate from My list) with search box, voice search where supported, manual typing, quick shortcuts and saved favorites, and an Ask-the-AI entry point using the optional BYOK assistant; pages open outside Nova TV in the device browser, full screen. Excluded from the kids profile. Previous: player controls auto-hide - the option bar over the video fades out after about 3 seconds without activity (fullscreen, TV preview and normal playback) and reappears on mouse move, touch, key, D-pad or gamepad input; the cursor also hides in fullscreen. Controls stay visible while a menu/modal is open, playback is paused or loading, or the volume slider is being adjusted. Everything else is unchanged, in 26 languages.
