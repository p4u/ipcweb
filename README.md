# Israeli Palestinian Confederation website

The content of the website is in the [`content`](content) folder, as plain text files. When you save a change on
GitHub, the website updates by itself in about three minutes.

## Add something

| I want to add… | Click | Then |
|---|---|---|
| **An event** | [New event](../../new/main/content/events?filename=2027-01-31-simulation-with-name.md&value=---%0Atitle%3A%20%22Simulation%20with%20NAME%2C%20short%20description%22%0Adate%3A%202027-01-31%0Atime%3A%20%229%3A00%20am%22%0Aend_time%3A%20%2211%3A00%20am%22%0Aregister%3A%20%22https%3A//us02web.zoom.us/meeting/register/PASTE%22%0Aimage%3A%20%22%22%0A---%0A%0AWrite%20here%20what%20the%20event%20is%20about.%0A) | Times are Los Angeles time. The site works out Jerusalem, London and New York, and moves the event to the archive when it ends. |
| **A recording** | [New recording](../../new/main/content/recordings?filename=2027-01-31-recording-simulation-with-name.md&value=---%0Atitle%3A%20%22Recording%20of%20the%20January%2031%2C%202027%20IPC%20simulation%20with%20NAME%22%0Adate%3A%202027-01-31%0Avideo%3A%20%22https%3A//www.youtube.com/watch%3Fv%3DPASTE%22%0Aimage%3A%20%22%22%0A---%0A%0AWrite%20here%20a%20summary%20of%20the%20meeting.%0A) | Paste the YouTube address. The picture comes from YouTube. |
| **A news article** | [New article](../../new/main/content/news?filename=2027-01-31-title.md&value=---%0Atitle%3A%20%22Title%20of%20the%20article%22%0Adate%3A%202027-01-31%0Asource%3A%20%22Name%20of%20the%20newspaper%22%0Alink%3A%20%22https%3A//PASTE%22%0Aimage%3A%20%22%22%0A---%0A%0AA%20few%20sentences%20about%20it.%0A) | `source` and `link` are for articles published elsewhere. |
| **A supporter** | [New person](../../new/main/content/people?filename=name-surname.md&value=---%0Atitle%3A%20%22Name%20Surname%22%0Aphoto%3A%20%22name-surname.jpg%22%0Afounding_committee%3A%20false%0A---%0A%0ABiography.%0A) | Upload the photo first. New people appear at the end of the list. |
| **A photo** | [Upload images](../../upload/main/content/images) | Use its file name in the line `image:` or `photo:`. |

Each link opens a form that is already filled in:

1. Change the file name at the top: only letters, numbers and hyphens, ending in `.md`. For events, recordings and news
   keep the date first. The rest of the name becomes the web address, so two files cannot share it.
2. Replace the example text, including every `PASTE`. Keep the quotes `"` around titles and addresses, and write `""`
   where you have nothing to put. Only the title and the date are always needed; an event also needs its time.
3. Press the green **Commit changes** button.

## Change or delete something

Open the file, press the pencil ✏️, edit, and press **Commit changes**. To delete, open the file and choose **Delete file** in the `…` menu.

- [Events](content/events) · [Recordings](content/recordings) · [News](content/news) · [People](content/people)
- [Pages](content/pages): home, mission, constitution, questions, donate, volunteers…
- [Settings](content/settings.yml): email, address, social networks, donation link, sign-up form
- To cancel an event, add the line `cancelled: true` under its date.

In the text, leave an empty line between paragraphs, use `**bold**`, `## Heading`, `[link text](https://address)`, and
put a YouTube address alone on a line to show the video.

## Translate

A translation is a second file next to the English one, with the language code before `.md`:

```
2027-01-31-simulation-with-name.md       English
2027-01-31-simulation-with-name.ar.md    Arabic
2027-01-31-simulation-with-name.he.md    Hebrew
```

It needs only the translated `title:` and text. Date, video and image come from the English file. Until a translation
exists, that language shows the English text with a short notice. The words used by the menus and buttons are in
[`content/i18n`](content/i18n), and the agreed vocabulary is in the [glossary](docs/translation-glossary.md).

To add a language, copy `content/i18n/en.yml` to, for example, `content/i18n/fr.yml` and translate it.

## If something goes wrong

The [Actions](../../actions) tab shows a red cross and the website stays as it was. Open the failed run: the last lines
say which file has the problem and what to change, for example `content/events/2027-01-31-x.md needs a "date:" line.` Every change can be undone from the file's **History**.

---

## For developers

Static site built with [Astro](https://astro.build), Node 24 or later.

```sh
npm ci
npm run dev       # http://localhost:4321
npm test          # unit tests
npm run build     # writes dist/
```

- `src/content.config.ts` defines the fields of each content type and `src/lib/content.ts` joins translations.
- `src/lib/redirects.mjs` keeps the addresses of the old WordPress site working.
- Visual rules are in [docs/design-system.md](docs/design-system.md).
- `.github/workflows/publish.yml` publishes on every push to `main` and once a day. GitHub pauses the
  daily run of a public repository after 60 days without changes; enable it again in the Actions tab.

### First publication

1. Push the repository to GitHub. In **Settings → Pages**, set **Source** to **GitHub Actions**, and run the *Publish website* action.
2. Check the preview at `https://<owner>.github.io/<repo>/`.
3. In **Settings → Pages → Custom domain** write `ipconfederation.org`, point the DNS records
   [as GitHub explains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site), run the action again and tick **Enforce HTTPS**.
4. Before switching off WordPress, set `donate_link` in the settings: the old card form ran inside WordPress and cannot move.
5. Submit `https://ipconfederation.org/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## License

Copyright © 2026 IPC Association (Israeli-Palestinian Confederation, Inc.), a California nonprofit organization,
15915 Ventura Blvd #302, Encino, CA 91436, USA.

This website is free software: you can redistribute it and/or modify it under the terms of the
[GNU Affero General Public License](LICENSE), version 3 or any later version. It comes without any warranty.

Material that belongs to others, such as photographs of guests and articles from newspapers, remains the property of
its owners and is not covered by this license.
