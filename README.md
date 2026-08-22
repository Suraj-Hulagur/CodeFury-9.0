# AURA — Citizen Accessibility Portal

AURA is an accessibility-first citizen portal built to make everyday digital services easier to understand, navigate, and use.

The idea behind it is simple: accessibility shouldn't be something a user has to go looking for. It should just be part of the experience from the moment they land on the page.

AURA pulls together accessible design controls, government schemes, community support resources, assistive tools, and simplified information into one place — built with people who face visual, hearing, cognitive, language, or digital-literacy barriers specifically in mind.

**Live Demo:** https://team-aprs.onrender.com/

---

## Why We Built This

Most websites assume everyone interacts with technology the same way. That assumption quietly shuts a lot of people out — anyone who needs larger text, a simpler layout, audio support, plainer language, or keyboard-only navigation ends up fighting the interface instead of using it.

It gets worse when you add government and support information into the mix. Finding out what you're eligible for often means hopping between several websites, decoding dense eligibility criteria, and reading through content that was never designed with accessibility in mind.

AURA tries to pull those pieces into one place — flipping the usual approach so the website adapts to the user, instead of the other way around.

---

## What's Inside

### Accessibility Controls
A set of interface controls that let people adjust AURA to how they actually use the web:

- Dark and light modes
- Dyslexia-friendly mode
- Text scaling and improved readability
- Keyboard-friendly navigation
- Audio and speech support

None of these were added just to check a box — each one exists because it solves a real friction point for someone.

### Multilingual Support
English, Hindi, and Kannada are built into the interface, so people aren't forced to navigate everything in English. Language itself can be a barrier, especially in accessibility contexts, so the translation layer covers the key parts of the app rather than being an afterthought.

### Read Aloud & Voice Support
Some information is just easier to hear than read, especially in dense sections like resources and community support. AURA's speech functionality lets users listen instead of relying entirely on reading.

### OCR & Text Assistance
Not all important information lives as selectable text — a lot of it is trapped inside images or scanned documents. AURA's OCR tools help pull that text out so it's actually usable.

### Community Resource Hub
This is built as a real resource directory, not just another info page. It covers:

- Government welfare schemes
- Disability-related support
- Helplines and support organizations
- State-specific and central government resources

Users can filter by state or support category, and an eligibility flow helps surface schemes that are actually relevant to them based on their answers. Everything here comes from verified sources, with links to official portals where they exist.

### Government Scheme Finder
Users answer a few quick questions — do they have a disability certificate, which state they're in, what kind of support they're looking for — and the system surfaces matching schemes as individual cards. That's a deliberate choice over a big table: it's easier to scan a few relevant cards than to hunt through rows of data.

### Support Organization & Helpline Directory
A searchable, filterable directory of organizations and helplines. Users can search and filter by category or state, call numbers directly, copy them, or have the information read aloud. Relevant national resources also surface automatically when someone searches within a specific state.

---

## Accessibility as a Design Principle, Not a Feature

A few of the decisions that shaped the product:

- Clear typography and strong visual hierarchy
- Responsive layouts with large, easy-to-hit interactive elements
- Keyboard-friendly controls and visible focus states
- Accessible labels throughout
- Dyslexia-friendly typography and adjustable text scaling
- Less reliance on dense tables, more mobile-friendly cards

The Community Resource Hub is a good example of this in practice. It originally used a traditional table, which was hard to scan and didn't hold up well on smaller screens. We rebuilt it with responsive cards that carry the same information in a format that's actually usable on a phone.

---

## Tech Stack

**Frontend:** React, Vite, JavaScript, HTML, CSS

**UI & Styling:** Custom CSS, responsive Grid/Flexbox, glassmorphism-based UI, theme variables

**Accessibility & Interaction:** Web Speech API / SpeechSynthesis, keyboard navigation, dyslexia-friendly typography, text scaling, theme switching

**Data & App Logic:** JavaScript-based application data, localized translation data, client-side filtering and eligibility logic

**Dev & Testing:** Node.js, npm, Vite production build, a custom JavaScript test suite

---

## Project Structure

```text
CodeFury-9.0/
│
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── Community.jsx
│   │   ├── Community.css
│   │   ├── Dashboard.jsx
│   │   ├── TopNavbar.jsx
│   │   └── ...
│   │
│   ├── services/
│   │   └── communityService.js
│   │
│   ├── App.jsx
│   ├── i18n.js
│   ├── index.css
│   └── india-inclusion-data.js
│
├── test-community.js
├── package.json
├── package-lock.json
└── README.md
```

This will likely evolve as the project grows, but the underlying idea stays the same: keep UI components, application data, shared services, and styling reasonably separated.

## Community Data Architecture

The Community page runs on its own service layer, which keeps filtering and eligibility logic out of the UI code. That service handles things like:

- Scheme eligibility checks and filtering
- Organization filtering by state or category
- Search

Separating this out makes the Community page easier to maintain — and easier to test on its own.

---

## Running It Locally

**1. Clone the repo**
```bash
git clone https://github.com/Suraj-Hulagur/CodeFury-9.0
cd CodeFury-9.0
```

**2. Install dependencies**
```bash
npm install
```

**3. Start the dev server**
```bash
npm run dev
```

Vite will spin up a local dev URL, usually `http://localhost:5173`. Open it in your browser and you're good to go.

## Production Build

```bash
npm run build
```

This generates the production files in the `dist/` directory. The build currently completes cleanly.

## Deployment

AURA is live and publicly accessible at:

**https://team-aprs.onrender.com/**

No local setup required to check it out.

---

## Design Approach

We wanted AURA to feel approachable, not clinical. It leans into a dark theme with glass-style panels and accent colors, but light mode is fully supported for anyone who prefers it.

That said, we made a point of not letting the experience depend on visual flair. Strip away the styling and the accessibility controls, readable information hierarchy, responsive layouts, and clear interactions still need to hold up on their own.

For resource-heavy sections like Community, the priority was scanability — smaller cards and filters instead of long tables or walls of text, so people can find what they need quickly.

---

## What We Learned

The biggest takeaway from building AURA: accessibility isn't just a list of features you bolt on.

A Read Aloud button doesn't make a page accessible if the information underneath is still confusing. A responsive layout doesn't help much if the buttons are still awkward to tap on a phone. Real accessibility touches almost everything — how information is presented, how people navigate, how they interact with controls, how they consume text, and how easily they can find support in the first place.

## What's Next

**More resource data** — expanding the Community Hub with more verified schemes, organizations, and state-specific resources.

**Stronger multilingual coverage** — deeper Kannada and Hindi support, and better translation for dynamically generated content.

**Better voice interaction** — evolving the current speech features into something closer to full voice-assisted navigation.

**Improved OCR** — supporting more document formats and improving accuracy for regional languages.

**Personalized accessibility profiles** — letting users save their preferred text size, theme, language, and speech settings so they don't have to reset them every visit.

**Deeper government service integration** — moving beyond information and toward actually helping people complete application workflows.

---

## Project Philosophy

> Accessibility should make technology easier to use — not make people feel like they're using a stripped-down, "special" version of it.

The goal is to make information easier to find, understand, and act on, especially for people who run into barriers with conventional interfaces. We're still improving AURA, but every feature comes back to one question:

**Can someone use this without having to fight the interface first?**

---

## Hackathon Context

AURA was built for **CodeFury 9.0**, under the **Accessibility & Inclusive Technology** theme — which focuses on reducing the barriers created by visual, hearing, motor, cognitive, language, and digital-literacy challenges.

Rather than tackling one narrow piece of that problem, we built a single portal that combines accessibility controls with practical information and real support resources.

## Team

Built by the CodeFury 9.0 team, working across frontend development, accessibility, data handling, UI/UX, testing, and integration.

## Links

- **Live Website:** https://team-aprs.onrender.com/
- **GitHub Repository:** https://github.com/Suraj-Hulagur/CodeFury-9.0
`

## License

This project was created for CodeFury 9.0.