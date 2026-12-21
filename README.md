# Naveen Singh — Portfolio (Holographic / AR Edition)

A from-scratch, dependency-free portfolio: plain HTML/CSS/JS, a Three.js
holographic particle scene in the hero, a custom cursor, scroll-triggered
reveals, and a "portal" launch transition on every live project link.

No build step. No npm install. No placeholders — every project link is a
real, currently-deployed site or a real GitHub repository.

## Run it locally

Just open `index.html` in a browser, or serve it so the fonts/3D library
load cleanly:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Deploy it (pick one, all free)

**Vercel**
1. Push this folder to a GitHub repo.
2. [vercel.com/new](https://vercel.com/new) → Import the repo.
3. Framework preset: **Other** (it's static — no build command needed).
4. Deploy. Done.

**Netlify**
1. [app.netlify.com/drop](https://app.netlify.com/drop) → drag this whole
   folder in. That's it — it's live in seconds.

**GitHub Pages**
1. Push this folder to a repo (as the repo root, or a `docs/` folder).
2. Repo Settings → Pages → set source to that branch/folder.
3. Your site is live at `https://<username>.github.io/<repo>`.

## File structure

```
index.html          All markup and content (edit text here)
css/style.css        Design system — colors, layout, responsive rules
js/scene.js           Three.js holographic particle background (hero)
js/main.js             Nav, cursor, scroll reveals, portal transition, contact form
assets/               Your real photo + both certification images
```

## Updating content later

- **Projects**: each is an `<article class="proj-card">` block in
  `index.html`. The `data-url` on the `.btn-launch` button is the real
  live link that the portal transition opens.
- **Skills bars**: the `--w` inline style on each `<i>` in the Skills
  section is the fill percentage.
- **Contact form**: submits via `mailto:`, so it works with zero backend —
  it just opens the visitor's email client pre-filled. If you want it to
  send silently in-page instead, wire it to a service like Formspree or
  Resend and replace the `submit` handler in `js/main.js`.

## Real projects linked in this site

| Project | Live | Source |
|---|---|---|
| ClientPulse | clientpulse-red.vercel.app | github.com/Naveen001-max/clientpulse |
| ARCFORM AI | arcform-ai.vercel.app | github.com/Naveen001-max/arcform-ai |
| Page Pulse | page-pulse-bice-ten.vercel.app | github.com/Naveen001-max/page-pulse |
| VisionAI Video Generator | local GPU app, no public deploy | github.com/Naveen001-max/VisionAI-VideoGenerator |
| LLM Network & QoE Lab | local Docker lab, no public deploy | github.com/Naveen001-max/llm-qoe-lab |
