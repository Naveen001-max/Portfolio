# Naveen Singh — Portfolio v2 (Senior Full-Stack Edition)

Rebuilt from scratch in a professional, motion-rich style — no holographic
theme this time. Plain HTML/CSS/JS, zero build step, zero fake content.

## Every motion feature you asked for, and where it lives

| Feature | Where |
|---|---|
| Toggle squash | Theme switch, top-right of nav |
| Hold-to-confirm | "Press & hold to send" button, Contact section |
| Magnetic buttons | Hero's "See live work" / "Get in touch" buttons |
| Tab pill glide | Nav links, Skills tabs, Projects filter tabs |
| Skeleton → content handoff | Experience timeline (scroll to it) |
| Button-to-progress | Each project's "Launch project" button |
| Origin-aware menu | The "⋯" button on the hero photo |
| Search expand | Magnifying-glass icon in the nav |
| Velocity tilt | Hero photo + every project card (move your mouse over them) |
| Liquid / morph effect | The blob transition when a project launches |
| Bonus: animated counters, marquee ticker, 3D flip cards (certs), scroll progress bar, live project search/filter, dual light/dark theme | Throughout |

## Run it locally

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Deploy (all free, zero config)

- **Vercel**: push to GitHub → [vercel.com/new](https://vercel.com/new) → Import → Framework: *Other* → Deploy.
- **Netlify**: drag this folder onto [app.netlify.com/drop](https://app.netlify.com/drop).
- **GitHub Pages**: push this folder to a repo, enable Pages in Settings.

## Experience & Certifications

Both sections now reflect your real LinkedIn data:

- **Experience**: R&D Intern at IIT Delhi, GDG on Campus IIMT Management
  Co-Lead, and AI & Data Analytics Intern at InAmigos Foundation — edit these
  in `js/main.js` → the `expData` array.
- **Certifications**: all 5 of your credentials (Tata, Deloitte Australia,
  two Packt/Coursera deep-learning courses, and the InAmigos internship
  certificate), with real credential IDs and verification links where
  LinkedIn provided one — edit these directly in `index.html` under
  `<section id="certs">`.

To add more of either later, just paste the new LinkedIn text in chat and
I'll slot it in the same way.

## File structure

```
index.html          Markup + content
css/style.css         Full design system (dark + light themes)
js/scene.js            Three.js hero background (floating geometry)
js/ui.js                 Reusable motion primitives (magnetic, tilt, pill-glide, counters, liquid morph)
js/main.js              Page wiring: nav, search, menu, tabs, timeline, forms
assets/                Your real photo + certification images
```
