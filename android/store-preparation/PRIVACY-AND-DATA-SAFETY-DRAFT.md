# SiNLESS7 Arcade — native Android privacy and disclosure draft

Source candidate a4de363dda0faf613ee4359cf1879b7c6d6fe6ad. Not legal approval, not a published policy and not a completed submission. The separate browser/PWA hosted product must have its own accurately scoped disclosure.

## Plain-language policy draft

SiNLESS7 Arcade is a collection of games and puzzles. The native Android edition is designed to work offline, without an account. Game progress, scores, daily completion, story unlocks and settings are stored locally on your device. You can reset local Arcade progress using the app's reset control or Android app storage settings. Resetting is irreversible. Uninstalling may remove local progress. There is no cloud sync or transfer between the native app and the website.

The candidate does not contain an integrated advertising network, account service or remote analytics. It is intended not to transmit game data off the device. The store and Android system may independently process purchase, installation or other platform activity under their own policies. Requests for support go to the specified publisher contact and will be used to respond to the request.

Publisher/controller, support contact, effective date and public URL: to be confirmed by Jai before publication. Do not claim an incorporated entity until confirmed. If data handling changes, update this disclosure before releasing the new version.

## Candidate data-safety worksheet (not final)
- Source: manifest explicitly removes INTERNET, disables Android backups and cleartext traffic; WebView uses packaged assets with explicit local path allowlist. Older Android build permission check passed, exact combined binary and SDK behavior verification pending.
- Data retained locally: localStorage sl7wh. No separate login or account deletion workflow required for a strictly offline app with no account; verify the final package doesn't create accounts.
- Data collected/transmitted: propose No only if final merged manifest, dependency inventory and network/runtime verification confirm none. Data shared: propose No subject to that same verification. Local-only gameplay progress is not evidence of remote collection.
- In-app reset control and deletion: verify reset touches Arcade only and explicitly confirms scope. Test no change to other apps.
- Ads: no ad SDK or network in the reviewed native source; check sponsor placements and store definition of ads before answering. Future sponsorship changes need new review.
- Native external links: WebView denies nonlocal navigation and requests. PWA has Google Fonts requests and external attribution links; do not reuse native no-collection statement for PWA.
- Age and content: actual game includes blackjack with fictional wagers (souls) and horror. Disclose simulated gambling, scary imagery and any other applicable content; do not preassign ratings or target minors until store/family rules reviewed.
- Include a readable privacy policy or link inside the native app and an approved public URL in the store listing. Neither is confirmed on current head. Implementation and independent re-test remain outstanding.

## Official references checked 26 Dec 2026
Google Play app content: https://support.google.com/googleplay/android-developer/answer/9859455
Data safety: https://support.google.com/googleplay/android-developer/answer/10787469
User data policy: https://support.google.com/googleplay/android-developer/answer/10144311
Samsung distribution guide: https://developer.samsung.com/galaxy-store/distribution-guide.html
