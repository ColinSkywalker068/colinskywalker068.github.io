# Colin Zhao’s academic website

This site uses [al-folio v1.2](https://github.com/alshedivat/al-folio/tree/v1.2), Jekyll, and al-folio’s versioned Ruby gems. The original MIT license is in [LICENSE](LICENSE). The homepage, navigation, and publication templates have small site-specific overrides. The shared styles are in [_sass/_scholar.scss](_sass/_scholar.scss).

## Update the site

| Content | File |
| --- | --- |
| Biography and portrait | `_pages/about.md` and `assets/img/` |
| Email and profile links | `_data/contact.yml` and the footer in `_config.yml` |
| News | `_news/YYYY-MM-DD-title.md` |
| Publications | `_bibliography/papers.bib` |
| Projects | `_projects/` and the existing category list in `_pages/projects.md` |
| CV | Encrypted file in `assets/pdf/colin-zhao-cv.enc` |
| Personal writing | `_pages/personal.md` and the optional `_notes/` collection |
| Personal gallery | `_data/sculptures.yml` and `assets/img/art/` (public-domain images linked to The Met by object ID) |

Copy an existing entry to add news or a project. A project can contain Markdown, math, a diagram, or a video. Supply alt text and captions where needed. For a gallery, wrap figures with captions in a `div` using the `gallery` class. For an essay, add a file under `_notes` with `layout: page`, a `title`, and a `date`. The personal page links to each note.

Add publications in BibTeX. Use `selected = {true}` for the homepage, `preview` and `preview_alt` for thumbnails, and `bibtex_show = {true}` to expose the citation. Use `pdf`, `arxiv`, `website`, `code`, or `dataset` for available resources. Give a preprint its real status in the `journal` or `note` field. The G³VLA figure comes from [Peng et al.](https://arxiv.org/abs/2606.24472) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and was resized for the web.

The Google Scholar profile URL and additional personal essays or galleries can be added when available. The supplied full-size source portrait is excluded from Git and the Jekyll build.

### Replace the locked CV

Keep the original PDF outside the site's tracked assets. Run `python -m pip install cryptography` if needed, then run:

```sh
python bin/encrypt_cv.py /path/to/local-cv.pdf assets/pdf/colin-zhao-cv.enc
```

Enter the password when prompted. Commit the encrypted file. The CV page decrypts it in the browser and renders it with locally hosted PDF.js 6.5.438. The viewer ships with the Apache license in `assets/js/pdfjs/LICENSE`. Anyone who knows the password can recover the original PDF from the encrypted file.

## Run locally

Use Ruby 3.3, Bundler 4.0.6, and Node.js for the theme tests. On Windows, run these commands in WSL or a RubyInstaller environment with the development kit.

```sh
gem install bundler -v 4.0.6
bundle install
bundle exec jekyll serve
node --test test/theme.test.cjs
```

The preview opens at `http://127.0.0.1:4000/`. For a production build, run `JEKYLL_ENV=production bundle exec jekyll build --strict_front_matter`.

## Deploy on GitHub Pages

The public site is hosted at [colinskywalker068.github.io](https://colinskywalker068.github.io/). Its public repository uses **GitHub Actions** as the publishing source in **Settings → Pages**. Push to `main` or run **Deploy GitHub Pages** from Actions to build and publish the generated site.

### Site password lock

GitHub Pages publishes the lock screen and the encrypted build while `site-lock/site.enc` is present. The source repository and its history are public. The browser unlocks the protected site and CV together.

To update the locked deployment, build the protected snapshot and seal it with the same password used by the CV:

```sh
JEKYLL_ENV=production bundle exec jekyll build --strict_front_matter --config _config.yml,_config.protected.yml --destination .qa/protected-build
python bin/encrypt_site.py .qa/protected-build site-lock/site.enc
```

Commit the updated encrypted snapshot. To restore the public deployment, remove `site-lock/site.enc` and push. The standalone CV password lock remains when the rest of the site is public.
