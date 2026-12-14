# Zanisha Solangi — Portfolio

A personal portfolio website for **Zanisha Solangi**, graphic designer in Karachi, Pakistan.
Built with plain **HTML5, CSS3 and vanilla JavaScript**. GSAP is used for scroll animation. It is
stored locally in `js/vendor/`, so the site works offline and needs no CDN.

---

## Run it locally

The site is static, so any local web server will run it. **Use a server rather than
double-clicking `index.html`**: some browsers limit `file://` pages, and the smooth theme switch
and font loading work best over `http://`.

**Option A — Python (already on most computers)**
```bash
cd zanisha-portfolio
python -m http.server 8000
```
Then open http://localhost:8000

**Option B — Node**
```bash
npx serve zanisha-portfolio
```

**Option C — VS Code**
Install the *Live Server* extension, right-click `index.html`, then choose **Open with Live Server**.

### Publish it
Upload the whole folder to Netlify (drag and drop), GitHub Pages or Vercel. You don't need a
build step.
After publishing, change the `og:image` URL in `index.html` to the full address
(for example `https://your-site.netlify.app/assets/images/og-image.jpg`). Link previews on social
platforms need an absolute URL.

---

## Structure

```
/
├── index.html                 single page, semantic sections, Person schema, Open Graph
├── css/
│   ├── themes.css             fonts, colour tokens, dark + light themes
│   ├── style.css              layout and every section
│   ├── animations.css         keyframes, start states, reduced-motion rules
│   └── responsive.css         tablet / phone rearrangements
├── js/
│   ├── theme.js               theme before first paint, toggle, localStorage
│   ├── cursor.js              custom cursor + magnetic buttons (mouse only)
│   ├── navigation.js          floating nav, full-screen menu, active section
│   ├── animations.js          GSAP / ScrollTrigger scenes
│   ├── main.js                filters, project viewer, skills, form, progress
│   └── vendor/                gsap, ScrollTrigger, Flip (v3.15, local copies)
└── assets/
    ├── projects/              web-ready artwork (+ -sm thumbnails)
    │   └── originals/         the supplied files, untouched
    ├── profile/               portrait (web sizes + untouched original)
    ├── images/og-image.jpg    social share image
    ├── icons/                 favicon.svg, apple-touch-icon.png
    └── fonts/                 Gloock, Instrument Serif, Hanken Grotesk (woff2)
```

## What's on the page

| # | Section | What it does |
|---|---------|--------------|
| 00 | Hero | The name in huge type with the arched portrait in front. The outlined surname crosses the portrait. On scroll the letters scatter, the surname fills in and the portrait opens to full screen. |
| 01 | The Designer | An editorial bio from the CV. Each word lights up as you read. Fact strip below. |
| 02 | Selected Work | Six key projects in a pinned **horizontal gallery**. |
| — | Feature | The LOST poster grows from a slit to full screen. |
| 03 | Archive | All 14 projects in an asymmetric grid with **animated filters**. Any project opens in the viewer. |
| 04 | Toolkit | Skills as large type. Pick one to see what it means and which pieces show it. No percentage bars. |
| 05 | Journey | A burgundy disc floods the screen, then the work experience and education timeline appear. |
| 06 | Services | Services drawn from the real work. An image follows the pointer on hover. |
| 07 | Contact | A dark, cinematic finale with the real contact details and a validated form. |

### Project categories (only ones with real work)
Brand Identity (2) · Logo Design (1) · Social Media (9) · Poster & Typography (1) · Packaging (1) · Print Collateral (2)

### Content rules followed
- Every name, date, skill, school and contact detail comes from the CV.
- Project descriptions only describe what is **visible in the artwork**. No clients, results or
  business claims are invented.
- The CV gives no dates or job title for the freelance work, so none are shown.
- The CV lists no certifications, so the page shows none.

## Image processing
Most supplied images were phone screenshots, with black bars, status bars and navigation buttons.
Each one was cropped to the artwork only. Nothing was stretched or retouched, and each keeps its
original aspect ratio. The untouched originals are in `assets/projects/originals/`.

| Web file | Original file |
|---|---|
| jv-consultant-identity.jpg | Consultant Global Trade Branding Mockup.png |
| lost-typographic-poster.jpg | IG post.jpg.jpeg |
| zanie-wordmark.jpg | WhatsApp Image … 7.46.51 PM.jpeg |
| protein-puffs-label.jpg | WhatsApp Image … 7.46.54 PM.jpeg |
| fall-decor-flash-sale.jpg | WhatsApp Image … 7.46.55 PM (1).jpeg |
| developer-business-card.jpg | WhatsApp Image … 7.46.55 PM.jpeg |
| smart-watch-post.jpg | WhatsApp Image … 7.46.56 PM.jpeg |
| eat-oclock-loyalty-card.jpg | WhatsApp Image … 7.46.57 PM (1).jpeg |
| summer-fridays-post.jpg | WhatsApp Image … 7.46.57 PM.jpeg |
| special-arrivals-post.jpg | WhatsApp Image … 7.46.58 PM.jpeg |
| banana-smoothie-post.jpg | WhatsApp Image … 7.46.59 PM (1).jpeg |
| eat-oclock-pistachio-post.jpg | WhatsApp Image … 7.46.59 PM (2).jpeg |
| modern-furniture-post.jpg | WhatsApp Image … 7.46.59 PM.jpeg |
| eat-oclock-food-menu.jpg | WhatsApp Image … 7.47.00 PM (1).jpeg |
| digital-agency-post.jpg | WhatsApp Image … 7.47.00 PM (2).jpeg |
| sweet-jalebi-post.jpg | WhatsApp Image … 7.47.00 PM.jpeg |
| protein-puffs-pouch.jpg | WhatsApp Image … 7.47.01 PM.jpeg |

**Tip:** most social posts came from screenshots and are only about 570 px wide. Exporting them again
from Photoshop or Illustrator at 1080 × 1080 will make them look sharper in the full-size viewer.
Keep the same file names and drop them into `assets/projects/`.

## The contact form
There is **no server**. When a visitor submits, the form checks every field and then opens their own
email app with a message to zanishasolangi@gmail.com already filled in. The form says this above
its button. To receive messages directly instead, connect a form service such as Formspree or Netlify Forms
in `main.js → form()`.

## Themes
Dark is the main experience: deep burgundy-black with ivory type and dusty-pink accents.
Light is an ivory editorial version with burgundy type. The Journey band and the Contact finale keep
their dark, cinematic colours in both themes. The choice is saved in `localStorage` (`zs-theme`) and
applied before the first paint, so the page never flashes the wrong theme. In supported browsers the
switch spreads out as a circle from the toggle button.

Palette: `#713B4B` burgundy · `#A65F70` rose · `#DDAEAD` dusty pink · `#F7EEE5` ivory.

## Accessibility & performance
- Semantic landmarks, one `h1`, a logical heading order, a skip link and descriptive alt text on every image.
- Every control works with the keyboard. The menu and the project viewer trap focus, close with Esc and
  return focus afterwards. The viewer's arrow keys change images.
- Focus outlines are visible. Text colours meet WCAG AA contrast in both themes.
- With `prefers-reduced-motion`, nothing is pinned or animated and all content is visible. The
  gallery becomes a normal horizontal scroller.
- The custom cursor appears only with a mouse or trackpad. Touch devices keep native behaviour.
- Below the hero, images lazy-load with fixed width and height, so the layout doesn't jump. Pointer
  effects use `requestAnimationFrame`.
- Pinned scenes run only on wide screens. Phones get a simpler stacked layout with light reveals.

## Credits
Fonts: Gloock, Instrument Serif and Hanken Grotesk (SIL Open Font License).
Animation: GSAP 3.15 with ScrollTrigger and Flip (free under GreenSock's standard license).
