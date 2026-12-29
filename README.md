# Mr Mustafa Academy

A responsive exam-preparation platform scaffold built with React and Vite.

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Current milestone
- Responsive academy workspace and mobile navigation.
- SAT / ACT / ACT 2 / AP entry points.
- Interactive sample practice flow with answer checking, explanations, filters, and bookmarks.
- Vocabulary sample with browser speech synthesis pronunciation.
- Session-only progress indicators.

## Important data status
The repository currently contains a small demonstration dataset only. It does **not** yet contain 15,000 verified exam questions or 6,373 vocabulary entries. Those must be imported from sources that explicitly permit reuse, with answer keys, explanations, and media validated. The PrepLira reference page could not be retrieved through the available inspection channel, so pixel-accurate comparison is not yet verified.

## Next engineering steps
1. Confirm source datasets and reuse permissions.
2. Implement persistent database and authentication.
3. Build complete exam / timed-test flows.
4. Import and validate question and vocabulary datasets.
5. Compare all reference pages and responsive states once the reference can be inspected.
6. Add automated tests and deploy to Vercel.
