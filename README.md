<!-- PROJECT INFO -->
<p align="center">
  <h2 align="center">lilykiwi.xyz</h2>

  <p align="center">
    <a href="https://lilykiwi.xyz/"><strong>View the live site »</strong></a>
  </p>
</p>
<br />

<!-- TABLE OF CONTENTS -->
<details open="open">
  <summary><h2 style="display: inline-block">Table of Contents</h2></summary>
  <ol>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#writing-content">Writing content</a></li>
    <li><a href="#project-layout">Project layout</a></li>
    <li><a href="#deploying">Deploying</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contributing">Contributing</a></li>
  </ol>
</details>

This is the source code for my personal website, [lilykiwi.xyz](https://lilykiwi.xyz). It's built with [Astro](https://astro.build) into a fully static site, with [Preact](https://preactjs.com) for the interactive bits (the header and section menu, and the GitHub repository list), plain CSS for styling, and [Bun](https://bun.sh) as the package manager.

Pages are driven by content on disk: blog posts are markdown files, photo albums are folders of images, and the about section is one markdown file.

## Usage

Install dependencies with `bun install`, then:

- `bun run dev` - starts the dev server with hot reload at <http://localhost:4321>.
- `bun run build` - typechecks, then builds the site to `dist/`.
- `bun run preview` - serves the contents of `dist/` locally, to check a production build.
- `bun run check` - typechecks only.

`bun run build` typechecks with `tsc`, which covers `.ts` and `.tsx` files but not `.astro` files (`astro check` doesn't support TypeScript 7 yet).

## Writing content

### Blog posts

Add a markdown file to `src/content/blog/`. The file name is the URL, so `my-post.md` is served at `/blog/my-post/`.

```md
---
title: My post
date: 2026-11-01
description: One line shown on the blog index.   # optional
tags: [thoughts]                                  # optional
draft: true                                       # optional, hides it from the built site
---

Anything after the frontmatter is ordinary markdown.
```

Drafts are visible in `bun run dev` (with a "draft" badge on the index) but are left out of `bun run build`.

### Photo albums

One folder per album under `src/content/albums/`. The folder name is the URL, so `iceland-2025` is served at `/gallery/iceland-2025/`.

```
src/content/albums/
  iceland-2025/
    album.md        <- required
    001.jpg
    002.jpg
```

```md
---
title: Iceland
date: 2025-08-14
description: Optional blurb shown at the top of the album.
cover: 002.jpg          # optional, defaults to the first photo
photos:                 # optional alt text and captions, keyed by file name
  001.jpg:
    alt: A black sand beach under cloud
    caption: Reynisfjara
draft: true             # optional
---
```

Every `jpg`, `jpeg`, `png`, `webp` or `avif` in the folder is included, sorted by file name (numerically, so `2.jpg` comes before `10.jpg`). Adding a photo is just dropping the file in.

Photos are resized and converted to WebP when the site is built. This also drops embedded metadata such as GPS location. The original files are never published (check `dist/` if you want to be sure).

Album folders are listed in `.gitignore`, so photos are never committed by accident: they stay on the machine you build from, so keep your own backup of them. To commit one on purpose, use `git add -f src/content/albums/<name>`.

### Home page

The "about" section is driven by one file, `src/content/about/about.md`. Its body is the bio, `github` is the username the profile picture is pulled from, and `specs` are the gear cards (each group's rows are `label: value`, shown in the order written):

```md
---
github: lilykiwi
specs:
  - title: pc
    rows:
      cpu: Ryzen 7 7800X3D
      gpu: RTX 4070
---

A line or two about me.
```

Below the spec cards is a "cool people i know !!" list, also from `about.md`. Each `people` entry takes a `name` and `url`, plus an optional `image`, and shows as a round avatar with the name underneath. The image is either a file next to `about.md` (say `someone.jpg`, referenced as `./someone.jpg`), resized and stripped of metadata at build time, or a link (`image: https://example.com/me.png`), which is loaded live from its own site so it follows whatever the person changes it to (it's sent without a referrer, and a link that breaks just shows an empty circle). Without one the card shows the name's first letter in a circle. The heading is `peopleTitle` (defaults to that text), and the whole section is hidden while `people` is empty:

```md
people:
  - name: someone
    url: https://example.com
    image: ./someone.jpg
```

`src/pages/index.astro` lays out the sections, and the project list is fetched client-side from the GitHub API.

### Adding a page with sections

Pages share one layout, `src/layouts/Base.astro`. Pass `sections` to get the floating section menu and scrollspy, and `hero` for the large header (the home page is the only one that uses it):

```astro
---
import Base from '../layouts/Base.astro';
---
<Base title="uses · lilykiwi.xyz" sections={[{ id: 'editor', label: 'editor', icon: 'person' }]}>
  <section id="editor" class="section">
    <h2 class="sectionHeading">editor</h2>
    ...
  </section>
</Base>
```

The available `icon` names are listed at the top of `src/components/sidebar.tsx`. Pages that don't pass `sections` get no menu button.

### The title

The "lilykiwi.xyz" title (in the hero and the nav strip) is a picture of the Nabla colour font, not text. Safari can't draw that font (it gets a black stand-in) and every browser would have to fetch it before the title showed. The pictures are in `public/` (`title-hero` and `title-brand`, each as AVIF and WebP, drawn at 4x the size they're shown at), and `src/components/titleImage.json` holds their sizes.

To change the text, or if the title's font sizes in `style.css` change (`.heroTitle` and `.navbar-brand`), regenerate them:

```sh
node scripts/gen-title.cjs            # or: node scripts/gen-title.cjs "other text"
```

Then open the address it prints in **Chrome or Firefox** (it refuses to draw in a browser that can't do colour fonts). The page draws the title, the script trims and converts the pictures and writes `titleImage.json`, then exits.

## Project layout

```
astro.config.mjs        Astro config (Preact integration, static output)
deploy.sh               publishes dist/ as a new release on the server
rebuild.sh              pulls, builds and runs deploy.sh (run by .github/workflows/deploy.yml and the daily timer)
scripts/systemd/        the daily timer for rebuild.sh
scripts/gen-icons.cjs   regenerates src/components/icons.tsx from @primer/octicons
scripts/gen-title.cjs   regenerates the title pictures in public/ and src/components/titleImage.json (see "The title")
public/                 the generated title pictures
  pocket/               a standalone budgeting app at /pocket/, installable on a phone (see its sw.js); entries stay in the visitor's browser
src/
  content.config.ts     schemas for the blog, albums and about collections
  content/
    blog/               markdown posts
    albums/             one folder per album
    about/about.md      the home page's bio, avatar username and spec cards
  layouts/Base.astro    <head>, global CSS, wraps every page in the Shell
  pages/                file-based routes: index, blog/, gallery/
  components/
    Shell.tsx           sticky header, scroll handling, section menu (hydrated in the browser)
    hero.tsx            the large header (heroTitle.tsx is its title, titleImage.tsx the title picture)
    navbar.tsx          the sticky link strip
    sidebar.tsx         scrollspy hook, section links and the floating hamburger
    repos.tsx           GitHub repository list (client-side fetch), repos/repoCard.tsx is one card
    container.tsx       centred page-width wrapper
    icons.tsx           generated SVG icons
    *.astro             server-rendered pieces: About, AlbumGrid, PostList, PageLink, Sections
  lib/albums.ts         finds the photos in each album folder
  lib/posts.ts          published blog posts, newest first
  style.css             all styles
```

## Deploying

On the server, run `bun run build`, then `bash deploy.sh`, which copies `dist/` into `/data/releases/<timestamp>` and points the `/data/www` symlink at it in one atomic step, keeping the last 5 releases. To roll back, re-point the symlink at an older release: `ln -sfn /data/releases/<timestamp> /data/www.tmp && mv -T /data/www.tmp /data/www`. The build output is plain static files, so any web server that serves a directory will do. Every page is a `<path>/index.html`, so URLs like `/blog/my-post/` work without any rewrite rules.

`rebuild.sh` does all of that in one go (pull, install, build, deploy), and runs automatically on every push to `main` and once a day. A failed build stops before the deploy, so the live site stays as it was. To set it up:

1. On the server, make an SSH key for the action with `ssh-keygen -t ed25519 -f deploy_key -N ''`, and add `deploy_key.pub` to `~/.ssh/authorized_keys`, limited to the one command: `command="bash /path/to/lilykiwi.xyz/rebuild.sh",restrict ssh-ed25519 AAAA...`
2. In the GitHub repo's Actions secrets, set `DEPLOY_SSH_KEY` (the contents of `deploy_key`), `DEPLOY_TARGET` (`user@host`) and `DEPLOY_KNOWN_HOSTS` (the output of `ssh-keyscan host`, checked against the server's real fingerprint). Then delete `deploy_key` from the server.
3. For the daily run, fill in the `CHANGE_ME` values in `scripts/systemd/lilykiwi-rebuild.service`, copy both files in that folder to `/etc/systemd/system/`, and run `sudo systemctl enable --now lilykiwi-rebuild.timer`.

## License

This project is licensed under the MIT license. See the [License](LICENSE) file for more information.

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change. This is a personal site so I may not accept all changes, but I will try to be as open as possible. If you want to use this code for your own site, feel free to fork it and modify it to your liking.
