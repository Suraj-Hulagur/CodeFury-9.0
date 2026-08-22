# AURA: Citizen Accessibility Portal

AURA is an accessibility-focused citizen portal designed to make everyday digital services easier to understand, navigate, and use.

The project was built around a simple idea: accessibility should not be something users have to search for. It should be part of the experience from the beginning.

AURA brings together accessible tools, government schemes, community support, assistive features, and simplified information in one place. The platform is designed with users who may have visual, hearing, cognitive, language, or digital-literacy barriers in mind.

## Live Website

**Live Demo:** https://team-aprs.onrender.com/

## Why We Built AURA

Many websites assume that every user interacts with technology in the same way.

That assumption creates problems for people who may need larger text, simpler interfaces, audio assistance, clearer language, keyboard navigation, or information in their preferred language.

Government and support information can also be difficult to find. Users may have to visit multiple websites, understand complicated eligibility requirements, or search through information that was not designed with accessibility in mind.

AURA tries to bring these pieces together in a single, easier-to-use interface.

Instead of asking users to adapt to the website, the website provides tools that allow the experience to adapt to the user.

## What AURA Provides

AURA combines several accessibility-focused features into one portal.

### Accessibility Controls

The platform includes controls that allow users to adjust the interface according to their needs.

These include:

* Dark mode
* Light mode
* Dyslexia-friendly mode
* Text scaling
* Improved readability
* Keyboard-friendly interaction
* Audio and speech support

The goal is not to add accessibility features just for the sake of having them. Each control is intended to make the interface easier to use for people with different needs.

### Multilingual Support

AURA supports multiple languages so that users are not forced to rely only on English.

The application currently includes:

* English
* Hindi
* Kannada

The translation system is integrated into the application so that important interface elements can be presented in the selected language.

This is particularly useful in an accessibility-focused application because language itself can become a barrier.

### Read Aloud and Voice Support

AURA includes speech-based assistance for users who may find reading large amounts of text difficult.

Important information can be read aloud through the application's speech functionality.

This is used in areas such as resource information and community support so that users can listen instead of depending entirely on visual reading.

### OCR and Text Assistance

AURA includes OCR-related functionality to help users extract text from images or documents.

The idea is to make information contained inside images more accessible instead of assuming that all important information is already available as selectable text.

### Community Resource Hub

The Community section was designed as a practical resource directory rather than simply another information page.

Users can find:

* Government welfare schemes
* Disability-related support
* Helplines
* Support organizations
* State-specific resources
* Central government schemes

The resource finder allows users to filter information based on factors such as state and support category.

The eligibility flow also helps users find potentially relevant schemes based on their responses.

The Community Resource Hub uses verified information available in the project's data sources and provides official portal links where available.

### Government Scheme Finder

The scheme finder allows users to explore support based on their requirements.

Users can provide information such as:

* Whether they have a disability certificate
* Their state
* The type of support they need

The system then identifies relevant resources.

Schemes are presented as individual cards so that users can quickly understand what a scheme is for instead of reading through a large table.

### Support Organization and Helpline Directory

AURA also provides a directory of organizations and helplines.

Users can:

* Search organizations
* Filter by category
* Filter by state
* Call available numbers directly
* Copy phone numbers
* Read information aloud

National resources can also appear when users search for support within a particular state.

## Accessibility as a Core Design Principle

Accessibility is treated as part of the product design rather than a separate feature.

Some of the design decisions we followed include:

* Clear and readable typography
* Strong visual hierarchy
* Responsive layouts
* Large enough interactive elements
* Keyboard-friendly controls
* Accessible labels
* Focus states
* Theme support
* Dyslexia-friendly typography
* Text scaling
* Audio assistance
* Reduced reliance on dense tables
* Mobile-friendly resource cards

The Community Resource Hub is one example of this approach. The original directory used a traditional table, which was difficult to scan and less suitable for smaller screens. We redesigned it using responsive cards that provide the same information in a more accessible format.

## Technology Stack

### Frontend

* React
* Vite
* JavaScript
* HTML
* CSS

### UI and Styling

* Custom CSS
* Responsive CSS Grid and Flexbox
* Glassmorphism-based UI
* Theme variables
* Responsive layouts

### Accessibility and Interaction

* Web Speech API / SpeechSynthesis
* Keyboard navigation
* Responsive controls
* Dyslexia-friendly typography
* Text scaling
* Theme switching

### Data and Application Logic

* JavaScript-based application data
* Localized translation data
* Client-side filtering and eligibility logic

### Development and Testing

* Node.js
* npm
* Vite production build
* Custom JavaScript test suite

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

The exact structure may change as the project evolves, but the main idea is to keep UI components, application data, shared services, and styling reasonably separated.

## Community Data Architecture

The Community page uses a dedicated service layer for resource-related logic.

This keeps filtering and eligibility logic separate from the UI.

For example, the Community service handles tasks such as:

* Scheme eligibility checks
* Scheme filtering
* Organization filtering
* State-based filtering
* Category filtering
* Search

This makes the Community page easier to maintain and also allows the logic to be tested independently.


## Running the Project Locally

### 1. Clone the repository

```bash
git clone <https://github.com/Suraj-Hulagur/CodeFury-9.0>
cd CodeFury-9.0
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Vite will provide a local development URL, normally:

```text
http://localhost:5173
```

Open the URL in your browser.

## Production Build

To create a production build:

```bash
npm run build
```

The production files are generated inside the `dist/` directory.

The current production build completes successfully.

## Deployment

The application is deployed as a web application and is publicly available at:

**https://team-aprs.onrender.com/**

The deployment allows the complete application to be accessed without setting up the development environment locally.

## Design Approach

We wanted AURA to feel approachable rather than clinical.

The interface uses a dark visual theme with glass-style panels and accent colors, while still providing a light mode for users who prefer it.

At the same time, we avoided making the interface dependent on visual effects. The accessibility controls, readable information hierarchy, responsive layouts, and clear interactions remain important even when visual styling is reduced.

For resource-heavy sections such as Community, we focused on scanability.

Instead of presenting large tables or long blocks of text, information is divided into smaller cards and filters so users can find what they need more quickly.

## What We Learned

One of the biggest lessons from building AURA was that accessibility is not only about adding features.

For example, adding a Read Aloud button does not automatically make a page accessible if the underlying information is difficult to understand or navigate.

Similarly, a responsive layout is not enough if the buttons are difficult to use on a phone.

This project pushed us to think about accessibility at multiple levels:

* How information is presented
* How users navigate the interface
* How users interact with controls
* How users consume text
* How users find support
* How the interface behaves on different screen sizes

## Future Improvements

There are several areas we would like to continue improving.

### More Comprehensive Resource Data

Expand the Community Resource Hub with more verified government schemes, organizations, and state-specific resources.

### Stronger Multilingual Coverage

Expand Kannada and Hindi coverage and gradually improve translations for dynamically generated resource information.

### Improved Voice Interaction

The current speech functionality can be expanded into a more complete voice-assisted navigation experience.

### Better OCR Support

OCR can be extended to handle more document formats and improve recognition accuracy for regional languages.

### Personalized Accessibility Profiles

Users could save accessibility preferences so that their preferred text size, theme, language, and speech settings are automatically restored.

### More Accessible Government Services

The portal could eventually provide simplified access to additional government services and application workflows instead of only providing information about them.

## Project Philosophy

AURA is built around a simple principle:

> Accessibility should make technology easier to use, not make users feel like they are using a special version of it.

The goal of the project is to make information easier to find, understand, and act on, especially for users who face barriers with conventional digital interfaces.

We are still improving the platform, but every feature is built with the same question in mind:

**Can someone use this without having to struggle with the interface first?**

## Hackathon Context

AURA was developed as part of **CodeFury 9.0** under the **Accessibility & Inclusive Technology** theme.

The problem statement focuses on creating inclusive digital experiences that reduce barriers caused by visual, hearing, motor, cognitive, language, and digital-literacy challenges.

Our approach was to build a single portal that combines accessibility controls with practical information and support resources rather than solving only one part of the problem.

## Team

Built by the CodeFury 9.0 team.

We worked across frontend development, accessibility, data handling, UI/UX, testing, and integration to bring the platform together.

## Links

* **Live Website:** https://team-aprs.onrender.com/
* **GitHub Repository:** `<https://github.com/Suraj-Hulagur/CodeFury-9.0>`
* **Documentation:** `<ADD_DOCUMENTATION_LINK>`
* **Demo Video:** `<ADD_DEMO_VIDEO_LINK>`

## License

This project was created for CodeFury 9.0.
