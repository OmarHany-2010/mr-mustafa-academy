# Mr Mustafa Academy

A responsive exam-preparation platform scaffold built with React and Vite.

## Run locally
\`\`\`bash
npm install
npm run dev
\`\`\`

## Build
\`\`\`bash
npm run build
\`\`\`

## Current milestone
- Responsive, top-navigation layout inspired by the clean learning-library structure of PrepLira.
- SAT / ACT / ACT 2 / AP entry points.
- Interactive sample practice flow with answer checking, explanations, filters, and bookmarks.
- Vocabulary sample with phonetic spelling and recorded dictionary audio when available.
- Browser text-to-speech has been removed from the vocabulary listening control. Audio playback uses a recording URL returned by the Free Dictionary API; when no recording is available, the UI shows that clearly instead of substituting an unreliable device voice.
- Session-only progress indicators.

## Important data status
The repository currently contains a small demonstration dataset only. It does **not** yet contain 15,000 verified exam questions or 6,373 vocabulary entries. Those must be imported from sources that explicitly permit reuse, with answer keys, explanations, and media validated. The current layout follows the publicly viewable PrepLira page structure and general visual direction; it is not a pixel-for-pixel copy or a copy of PrepLira's source code or protected assets.

## Next engineering steps
1. Confirm source datasets and reuse permissions.
2. Implement persistent database and authentication.
3. Build complete exam / timed-test flows.
4. Import and validate question and vocabulary datasets.
5. Compare responsive behavior and refine the experience.
6. Add automated tests and deploy to Vercel.
