# yvesmurh.github.io

My personal home online. GitHub Pages builds it with Jekyll at every push to `main`.

## Publish a blog post

1. In `_posts/`, create a file named `YYYY-MM-DD-short-title.md`, e.g. `2026-12-28-my-first-pycon.md`.
2. Copy the content of `_drafts/template.md` into it and write.
3. Commit to `main`. The post is online after a minute or two, on `/blog/` and on the home page.

A post dated in the future stays hidden until the site is built again after that date.

### In both languages

Create a second file for the translation. Give both files the **same `ref`**, and set `lang: en` in one
and `lang: fr` in the other. The EN/FR button then switches between them.
A post in only one language is shown to everybody.

## Change text on the home page

English is in `index.html`. French is in `fr.js`, under the same name as the `data-i18n` attribute.
If a French text is missing, the English one is shown.

## Preview on your computer

Opening `index.html` directly no longer works, because Jekyll has to build the pages first:

    gem install jekyll webrick
    jekyll serve

Then open http://localhost:4000. Add `--drafts` to see the files in `_drafts/`.
