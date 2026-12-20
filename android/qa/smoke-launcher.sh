#!/usr/bin/env bash
set -euo pipefail
apk="${1:?APK path required}"
pkg=com.sinless7.arcade.preview
component="$pkg/com.google.androidbrowserhelper.trusted.LauncherActivity"
adb shell getprop ro.build.version.sdk
adb install -r "$apk"
# Require an installed HTTPS handler before testing the real launcher.
browser="$(adb shell cmd package resolve-activity --brief -a android.intent.action.VIEW -d https://thesinlessdevil-cpu.github.io/sinless7-arcade/ | tr -d '\r' | tail -1)"
[[ "$browser" == */* ]] || { echo "No HTTPS browser on emulator: $browser" >&2; exit 1; }
echo "HTTPS handler: $browser"
browser_pkg="${browser%%/*}"
for attempt in 1 2 3; do
  # Test a genuine cold launch, including the browser task from the previous run.
  adb shell am force-stop "$browser_pkg"
  adb shell am force-stop "$pkg"
  adb logcat -b all -c
  result="$(adb shell am start -W -n "$component")"
  printf '%s\n' "$result"
  grep -q '^Status: ok' <<< "$result"
  # Observe asynchronous startup and Chrome handoff before inspecting crash logs.
  sleep 8
  adb logcat -b crash -d -v brief | tee "launcher-crash-$attempt.log"
  if grep -Fq "Process: $pkg," "launcher-crash-$attempt.log"; then
    echo "FAIL: Arcade launcher crashed during cold start $attempt" >&2
    exit 1
  fi
  adb logcat -b main -b system -d -v brief > "launcher-start-$attempt.log"
  # LauncherActivity may open a TWA/custom tab or finish into an external browser.
  # Require a non-Arcade browser activity to be started, rather than no-op success.
  grep -E 'ActivityTaskManager.*START u[0-9]+ .*cmp=(com\.android\.chrome|com\.google\.android\.apps\.chrome|org\.chromium\.[^/ ]+|com\.android\.browser)/' "launcher-start-$attempt.log" || {
    echo "FAIL: no observed browser activity handoff during start $attempt" >&2
    exit 1
  }
  echo "PASS: cold launch $attempt, browser handoff, no Arcade fatal exception"
done
