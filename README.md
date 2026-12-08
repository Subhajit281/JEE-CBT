# jeeCracker
## Run
Needs Node 22+ and Android Studio.

    npm install
    npm run check
    npm run web                  # browser preview
    npx cap add android          # first time only
    npx cap sync && npx cap open android

## Add papers
Put one JSON file per paper in www/papers/ (format: sample.json) and list it in index.json.
`answer` is the option position starting at 0 (A=0, D=3), or the number for `num`.
`image` (optional) is a figure path or URL. Text is plain Unicode; LaTeX between $ signs is rendered with KaTeX.
A full JEE Main paper uses "minutes":180. Default marking is +4 / -1 for both types.
Optional paper field: `"marking":{"mcq":{"correct":4,"wrong":1},"num":{"correct":4,"wrong":0}}`.
Optional question fields: `marks`, `neg` (penalty, positive number), `solution` (shown in review).
Optional index.json fields (shown on paper cards): `count`, `subjects`, `marks`.
Questions are grouped by subject; MCQs form Section A and numerical questions Section B.

## Navigation
Back button / swipe-back returns to the previous screen and finally Home. During a test it asks
before leaving; "Pause and exit" saves answers and freezes the timer (resume from Home).
For double-back-to-exit on Android: `npm i @capacitor/app && npx cap sync`.

## Backend (no login)
Host the papers folder on any static HTTPS host with CORS enabled (e.g. GitHub Pages)
and set BASE in www/app.js. Downloaded papers are cached on the device.
Answers are inside the JSON, so this is for practice, not secure exams.

## Play Store
1. Change appId in capacitor.config.json before `cap add` (it is permanent once published).
2. Android Studio: Build > Generate Signed App Bundle (.aab). Back up the keystore.
3. In Play Console add the listing, icon, screenshots, privacy policy and Data safety form.
4. New personal accounts must run a closed test before production access.

## Import the dataset
    pip install datasets
    python scripts/import_dataset.py
    npm run check

Questions with figures are skipped. Data appears to match eQOURSE/jee-main-questions (CC BY 4.0): confirm the source and credit it.
