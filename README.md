# Cristian Gutierrez · Portfolio

Run `npm install --legacy-peer-deps` and `npm run dev` for a local preview.

## Add an experience

Duplicate an entry in `src/experience.json` and place it in display order, most recent first. For overlapping roles, use the end date. Keep the current role first.

- Choose a unique lowercase `id` for the URL fragment. Avoid top, start, about and contact.
- Set `company`, `role`, `period`, `description`, `url` and the `technologies` array.
- Set `color` for the background and `ink` for readable text.
- Use image URLs for `logo` and `photo`, or put files in `public/img` and reference them as `/img/filename`. Use a logo on white and a photo with the subject near the center. Describe the photo in `alt`.

The menu, links, color transitions and scroll markers follow the array automatically. To check changes run `npm run lint`, `npm run lint:css` and `npm run build`. Vite regenerates `docs/` for GitHub Pages. Building does not publish the site.

## Visual sources

The original portrait comes from this repository. Six company images and logos come from the portfolio mockup. Preview assets for [Hoag](https://www.hoag.org/) and [ACRRM](https://www.acrrm.org.au/) come from their public homepages. Confirm reuse rights or substitute approved assets before publishing. Roboto Mono is bundled with its license in public/.
