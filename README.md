# Montaherul Islam — 3D Portfolio

A fast, single-page portfolio for **Montaherul Islam**, Full Stack Web Developer from
Chattogram, Bangladesh. Dark theme with a lime-green accent, a floating pill navigation,
and an interactive 3D ID badge in the hero that tilts with your mouse.

Built with plain HTML, CSS and JavaScript — no frameworks, no CDN, no build step,
no trackers. It loads fast because there is nothing heavy to load.

## Files

| File | What it is |
| --- | --- |
| `index.html` | All page content: hero, about, experience, projects, certificates, skills, contact |
| `styles.css` | All styling, including the 3D badge, responsive layout and reduced-motion support |
| `script.js` | Interactions: badge tilt, role rotator, project filters, certificate lightbox, mobile nav |
| `assets.js` | Photos and certificate images embedded as base64 JPEG data URIs |
| `README.md` | This file |

Images are embedded in `assets.js` on purpose: the whole site is five text files, so it can be
pushed, copied or hosted anywhere without worrying about image paths breaking.

## Run it locally

Just open `index.html` in a browser. Everything works from the file system.
For a local server (closer to production):

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy

### GitHub Pages
1. Push these files to a GitHub repository.
2. In the repo, go to **Settings → Pages**.
3. Under "Build and deployment", choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Save. Your site appears at `https://<username>.github.io/<repo-name>/` in a minute or two.
5. To use a custom domain, add it under **Settings → Pages → Custom domain** and point a
   DNS `CNAME` record at `<username>.github.io`.

### Vercel
1. Go to [vercel.com](https://vercel.com) and import the GitHub repository.
2. Framework preset: **Other**. No build command, no output directory change needed.
3. Deploy. Add a custom domain under **Project → Settings → Domains** if you want one.

Netlify works the same way: drag the folder onto Netlify Drop, or import the repo with no build command.

## Replace the photo or certificates

Images live in `assets.js` as keys: `portrait`, `about`, `certCse`, `certCyber`,
`certIeee`, `certThesis`.

To swap one:

1. Prepare the new image as a JPEG, resized sensibly (portrait ~640px wide,
   certificates ~900px wide, quality around 75 — keeps the page fast).
2. Convert it to a base64 data URI. On Linux/macOS:

   ```bash
   python3 -c "import base64,sys; print('data:image/jpeg;base64,' + base64.b64encode(open(sys.argv[1],'rb').read()).decode())" new-photo.jpg
   ```

3. In `assets.js`, replace the long string for that key with the new data URI. Keep the quotes and comma.
4. Refresh the page. No other file needs to change.

To add a certificate, add a new key in `assets.js`, then copy one of the
`<figure class="cert-card">` blocks in `index.html` and update its `data-asset`,
`data-cert`, title and caption.

## Edit the content

- **Projects, skills, experience, contact links** — plain HTML in `index.html`, edit the text directly.
- **Colours** — CSS variables at the top of `styles.css` (`--lime` is the accent colour).
- **Rotating roles** in the hero — the `roles` list near the top of `script.js`.

## Notes

- No phone number is published on the site; contact is email, GitHub and LinkedIn.
- Certificate thumbnails have student/certificate ID numbers redacted.
- The site respects `prefers-reduced-motion`, works with keyboard navigation,
  and is fully responsive down to small phones.
