# Arcade release preparation (private working draft)
Package: com.sinless7.arcade. Version 1.0.1 (candidate).
Current web game: https://thesinlessdevil-cpu.github.io/sinless7-arcade/
Release origin: https://arcade.sinless7.com/ (not yet provisioned).
## Store listing draft
Name: SiNLESS7 Arcade
Short description: Daily puzzles, classic board games and an original horror story adventure.
Full description: Play 15 puzzle and board games, including Sudoku, chess, word games and more. Seven daily challenges give you fresh puzzles to explore. The original horror story mode provides a different kind of adventure. After the initial online visit, supported cached games can be played offline. Internet access is needed to obtain updates and initially load the games. Current version has no account or payment requirement.
## Privacy and content review
Source inspection: browser localStorage key sl7wh stores game progress/settings; IndexedDB sl7music stores locally selected music; Google Fonts remote requests and GitHub Pages hosting must be considered in privacy disclosures. Review all source paths, hosting logs, browser implementation and bundled dependency manifests before selecting Play Data safety answers. Never assert no collection based on local storage alone. No new trackers or ads added. Existing reset controls and clearing browser/site data require verification. Support contact and legally accurate privacy policy require founder-approved publisher identity and contact.
## Release gates
- Verify CI APK/AAB, inspect merged manifest permissions and dependencies.
- Debug preview uses live GitHub Pages and distinct package; production bundle is unsigned and targets unprovisioned dedicated origin.
- Establish dedicated HTTPS origin serving same app content; preserve existing progress where possible; test migration explicitly since browser storage is origin-scoped.
- Publish Digital Asset Links at origin root only after final certificate fingerprint and package ownership verified. No dummy fingerprints.
- Verify real phone install, offline reopen, game play, selected local music, rotation, back navigation, clean upgrade, accessibility.
- Obtain actual gameplay screenshots and feature graphic; content rating questionnaire must reflect horror mode.
- Audit third-party licences and provider disclosures; privacy policy and data safety declarations must match shipped app.
- Obtain developer registration, final signing configuration, store submission and approval separately. No public upload, paid services, or production signing keys generated here.

## Android startup regression
The 1.0.0 preview could crash because Android Browser Helper 2.8.0 changes the enabled state of ManageDataLauncherActivity at launch, but the app manifest did not register the activity. 1.0.1 registers the private management activity and matching variant launch URL. The source and packaged manifest contract checks, and three cold starts on an Android API 36 emulator, must pass before distributing a corrected preview. Compare the new APK signer with the original preview signer before instructing a device update; a different signer cannot update that installation in place. Never uninstall the working web app or clear browser site data. The actual Galaxy S24 Ultra Android 17 check is still a separate gate.
