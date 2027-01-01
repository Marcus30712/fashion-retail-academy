# Release verification · 0.64.0

## Offline installation and upgrade

Local production builds, served from the same localhost origin under Chromium. Request counts below cover HTML and chapter requests through worker activation. They are not elapsed times or compressed transfer sizes.

| Scenario | HTML requests | Chapter requests |
|---|---:|---:|
| Fresh 0.63.1 | 3 | 53 |
| Fresh 0.64.0 | 2 | 53 |
| 0.63.1 to 0.64.0 worker installation, before reload | 1 | 0 |
| Between two 0.64.0 builds with one missing and one corrupted chapter | 1 | 2 |

The initial page still downloads separately from the worker's verified offline copy. The worker uses one response for the directory and index URLs. The uncompressed HTML changed from 936,848 to 937,036 bytes. The improvement comes from avoiding a redundant download. No real-device latency claim is made.

The worker compares each chapter with the existing eight-character content tag in its URL. This detects accidental mismatches. It does not authenticate the publisher. Only matching files from the same application's cache scope are reused. A previous release's renamed chapters remain available for one transition. Test this with the redeployment and corruption checks in tests/build_test.py.

## Progress and navigation

After applying the update, the offline indicator counted 53 chapters. With Chromium offline, a test learner reloaded the app, completed lesson 1-1 and earned 23 XP. A file exported while offline was imported into a fresh browser context. XP, course progress, streak data, badges, bookmarks, lesson activity and statistics matched after reload. Automated coverage also checks cancellation and malformed simulation history.

The tour defers the update dialog until it closes when the running page already includes the new handler. An open 0.63.1 tab still uses its old dialog handling until refreshed.

## Device follow-up

On iPhone Safari and the installed home-screen app, verify the offline indicator, cold launch in airplane mode, edge gestures, export to Files and restore into a separate test profile. Browser emulation does not verify iOS storage eviction or native navigation behavior.
