# Sultan Photo Video Arts — website source

A responsive, static website for Sultan Photo Video Arts. The project is plain HTML, CSS and JavaScript; it does not require a build step or a framework.

## Deploy with your preferred hosting provider

1. Commit and push the contents of this folder to your Git repository.
2. In your hosting provider, import/connect that repository.
3. Set the publish directory to the repository root (`/`). There is no build command.
4. Connect `sultanphotovideoarts.co.ke` in your hosting provider and follow its DNS instructions.

The entry page is `index.html`.

## Project structure

- `index.html` — website markup and page sections
- `assets/css/styles.css` — responsive styling
- `assets/js/site.js` — gallery, interactions, WhatsApp enquiry and content loading
- `media/` — logo and favicon assets; uploaded portfolio media is stored here by the CMS
- `content/site.json` — business details, homepage text and social links
- `content/portfolio.json` — portfolio entries
- `admin/` — Decap CMS dashboard and configuration

## WhatsApp and contact details

The WhatsApp contact is configured for **0702874196** (international format `254702874196`). The contact details and default enquiry message can be edited in `content/site.json` or through the CMS once configured.

## Add and edit portfolio work

The portfolio reads entries from `content/portfolio.json`. You can add entries manually using the existing JSON structure, or use the CMS dashboard after completing its GitHub authentication setup. Keep uploaded media in `media/` and use paths beginning with `/media/` in content.

For long videos, use a YouTube or Vimeo URL rather than committing large video files to Git. Keep image files optimized for web use.

## Social media links

Edit the `socials` array in `content/site.json`. Each item has a platform name, profile URL, handle and enabled flag. The initial handle is `@sultanphotovideoarts`.

## CMS setup note

The `/admin/` dashboard is configured for Decap CMS with the Decap Turbo GitHub backend. Before using it, create/configure the CMS site and replace `REPLACE_WITH_DECAP_TURBO_SITE_ID` in `admin/config.yml` with the Site ID provided by Decap Turbo. Complete the GitHub authorization/setup required by Decap Turbo. The CMS is optional: the public website can also be updated by editing the JSON files and committing the changes.

## Local preview

Open `index.html` in a browser, or run a simple local static server from this directory, for example:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.
