# SiNLESS7 Arcade Android QA package
Internal testing only. Package IDs: com.sinless7.arcade (unsigned release),
com.sinless7.arcade.qa (debug test). API 28–36, target API 36.
The existing web/PWA assets are copied byte-for-byte at build, including credits.
This standalone offline wrapper does not use an Internet permission, TWA domain
association or external fonts; fallback typography may differ. PWA progress and
native app progress are separate. Native content updates need rebuilt releases.
No paid store account, signing credential, deployment or production release.
Only install the QA APK after CI and founder approval. Release AAB needs founder
signing, real device validation, policy/store review and approval.
