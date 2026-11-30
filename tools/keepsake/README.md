# Keepsake builder

Turns one approved customer story into a private page that reads like a book.
This folder is a tool. It is not part of the published site (only `site/` is).

Customer stories, photos and generated pages stay out of the repo (see `.gitignore`).

## Use

1. Make `stories/<name>.json` with these fields:
   `slug`, `type`, `label`, `names`, `date_label`, `title`, `paras` (list),
   `pull_quote`, `photos_dir` (folder, relative to the file), `photos` (file names), `note`.
2. Run `python3 build.py stories/<name>.json` (macOS: it uses `sips` to convert photos).
3. The page is written to `out/k/<random code>/`. The code is saved in `tokens.json`
   so the link stays the same when you rebuild.

Only build a story after the customer has approved the text and photos.
The page is `noindex`; the random code keeps the link unguessable.

## Automatic build (tick in the Google Sheet)

`apps-script/` has the sheet script and its setup. `.github/workflows/build-keepsake.yml` receives the
tick, runs `build_from_payload.py` (downloads the photos from Tally only, builds the book with the token
chosen in the sheet) and `add_to_shelf.py` (adds the book to the homepage shelf), then commits to `main`.
Both scripts are safe to run twice for the same token.
`import_tally.py` is the manual route: it turns a Tally CSV export into draft story files.
`build_from_payload.py` also handles `{"action":"remove","token":"..."}`: it deletes `site/k/<token>/` and takes the book off the shelf (`add_to_shelf.py --remove`).
Photo frames pick a layout from each photo's shape, so tall photos get tall frames and nothing is cropped.
The photo page shows up to 4 photos (2 by 2 for four). Extra uploads are never downloaded or saved.
