# Firebase Firestore setup

Project: `twinbeam-community-levels`

The web app config is already embedded in `index.html`. The multiplayer level browser uses the Firestore collection `levels`.

## Current state

Firestore is created in the `nam5` region (US). Public read and validated anonymous create rules are active. Updates and deletes are denied.

## Deploy the rules

With Firebase CLI installed and signed into the owner account, run this from this folder:

```powershell
firebase deploy --only firestore:rules --project twinbeam-community-levels
```

If Firestore has not been created yet, create its database first in Firebase Console → Build → Firestore Database. Select a region and finish database creation. Then deploy the included rules.

These rules allow anyone to read and create validated levels and prohibit edits/deletes. Public anonymous uploads can be abused; enable App Check or add Firebase Authentication and rate limits before broad public launch.
