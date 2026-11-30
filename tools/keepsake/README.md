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
