# Mr Mustafa Academy

A responsive exam-preparation workspace built with React and Vite.

## Run locally
\`\`\`bash
npm install
npm run dev
\`\`\`

## Build
\`\`\`bash
npm run build
\`\`\`

## Current interface
- Homepage with an interactive question preview and exam entry cards.
- SAT / ACT / ACT 2 / AP practice area with search, section and difficulty filters, answer explanations, and bookmarks.
- A short timed mini-mock demonstration with results and explanations.
- A learning library organized into Grammar, Reading, Expression, Strategy, and Math.
- Rule Lab, Math & Desmos, Resources, and Word Workshop sections.
- Vocabulary search, topic filters, sample word quiz, saved-word controls, phonetics, and dictionary audio playback when a real recording is available.
- Responsive top navigation and mobile menu.

## Content and integration status
This is an independently implemented interface inspired by the published page hierarchy and publicly described learning flows of PrepLira. It does not copy PrepLira's source code, private data, protected assets, or full question bank.

The current repository contains a small **sample** question and vocabulary set. It does not yet contain 15,000+ verified questions, 6,373 vocabulary entries, the full mock-test library, or the complete set of lesson materials. Counts and score estimates are not fabricated. The mini mock is a four-question demo and is not an official SAT/ACT score predictor.

Vocabulary audio is requested from the Free Dictionary API. The app uses audio recordings returned by the dictionary service when available; it does not fall back to browser text-to-speech. When no recording is supplied, the page shows the phonetic guide and an unavailable notice.

Log in / Sign up are currently visual front-end flows only. Authentication, persistent cloud progress, question imports, and review scheduling still need to be connected.

## Next steps
1. Confirm reusable source data and permissions.
2. Connect authentication and a persistent database.
3. Import and validate the complete authorized question and vocabulary datasets.
4. Build complete timed mock exams and lesson content.
5. Add automated end-to-end tests and deploy refinements.
