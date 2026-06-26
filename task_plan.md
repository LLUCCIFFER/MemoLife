# Task Plan: MemoLife Product Build

## Goal
Build MemoLife iteratively according to TODO.md, starting with Round 1: a runnable frontend foundation, design tokens, base components, mock data, routes, and the first mobile-first Today storyboard screen.

## Current Phase
Post-Round 9 AI integration and segmentation hotfix complete; next: Round 10 QA

## Phases

### Round 1: Engineering Foundation & Design Tokens
- [x] Re-read PRD.md, DESIGN.md, and TODO.md
- [x] Confirm repository has no existing app stack
- [x] Create Vite + React + TypeScript app structure
- [x] Add design tokens and base styling
- [x] Add mock data structures
- [x] Implement routes and base components
- [x] Build first Today storyboard screen
- [x] Verify local app starts and responsive layout holds
- **Status:** complete

### Round 2: Quick Capture MVP
- [x] Text capture
- [x] Image preview capture
- [x] Voice entry placeholder or browser capability
- [x] Tags, mood, edit/delete/undo
- **Status:** complete

### Round 3: Today Storyboard & Memory Basics
- [x] Date switching
- [x] Day detail
- [x] Calendar marks
- [x] Empty and sparse-record states
- **Status:** complete

### Round 4: AI Diary Generation v1
- [x] Diary prompt/generator
- [x] Mock AI output interaction
- [x] Output structure: title, three summaries, body, quote, emotion tail
- [x] Tone selection, regenerate, edit, save
- [x] Fact-bound generation
- **Status:** complete

### Round 5: Plog Workbench v1
- [x] Select photos and record fragments
- [x] Aspect ratio controls: 1:1, 4:5, 9:16
- [x] Comic, cutout, filter, and commentary templates
- [x] Preview and PNG save/export
- [x] Verify exported width >= 1080 and responsive layout
- **Status:** complete

### Round 6: AI Plog Copy & Style Enhancement
- [x] Extract title, caption, and keywords from diary/fragments
- [x] Recommend templates from selected record types
- [x] Support editable Plog title and caption
- [x] Add color swatches and font style controls
- [x] Preserve selected media while switching styles
- **Status:** complete

### Round 7: Memory System & Search
- [x] Implement keyword search
- [x] Add topic collections
- [x] Add calendar heat area
- [x] Add On This Day memory recall
- [x] Add record-type filters
- [x] Export one day as Markdown or image collection
- **Status:** complete

### Round 8: Interaction Polish & Habit Mechanics
- [x] Add micro-feedback for save, generate, and delete flows
- [x] Add gentle reminder and evening diary entry point
- [x] Add lightweight streak or recorded-day display
- [x] Add AI follow-up prompts when a day has too few records
- [x] Improve empty-state copy
- [x] Respect reduced motion
- **Status:** complete

### Round 9: Privacy, Data & Settings
- [x] Add privacy explanation
- [x] Add AI generation data-use notice
- [x] Support deleting one record with generated-content impact
- [x] Support deleting generated content for a day
- [x] Support clearing local data
- [x] Support exporting user data
- **Status:** complete

### Post-Round 9 Quality Hotfix: Diary Tone & Plog Studio Completion
- [x] Make AI diary tone generation materially different across cute, gentle, movie, and concise styles
- [x] Connect Today page Plog card to the Studio workflow
- [x] Expand Studio into a complete workbench with material basket, upload entry, selection controls, style controls, save feedback, and saved-output history
- [x] Persist saved Plog outputs back to the active day
- [x] Verify build, route interaction, tone differences, Studio save feedback, and 320/390px Studio layout
- **Status:** complete

### Post-Round 9 Quality Hotfix: Natural Diary, Cutout & Persistence
- [x] Rewrite local diary generation to reduce template-like phrasing and keep tone differences subtle
- [x] Clean source-fragment punctuation before composing diary body text
- [x] Add localStorage persistence for active date and memory archive
- [x] Add Studio draft persistence for title, caption, selected style, aspect ratio, selected materials, cover image, uploaded images, theme, and font
- [x] Improve cutout style so preview and PNG export use a sticker-like non-rectangular white outline
- [x] Save generated Plog image data and show saved-output thumbnails with re-download actions
- [x] Verify build, draft restore after refresh, saved output restore after refresh, cutout PNG download, and natural diary regeneration
- **Status:** complete

### Post-Round 9 Quality Hotfix: AI Diary, AI Cutout & Studio Refresh
- [x] Update PRD to specify real AI diary integration, transparent fallback, browser-side AI subject segmentation, and Studio refresh/persistence acceptance
- [x] Add OpenAI-compatible AI settings for API Key, Base URL, and model
- [x] Route diary generation through cloud AI when configured, with structured JSON output and local fallback when unavailable
- [x] Fix Studio refresh-copy interaction so each click creates a visible title/caption variant
- [x] Add browser-side AI background removal for cutout style, including SVG rasterization before segmentation
- [x] Persist cutout results and Studio copy variant so refreshed pages keep the current work
- [x] Verify build, refresh-copy change, AI fallback messaging, settings UI, and completed AI cutout preview
- **Status:** complete

## Key Questions
1. Does Round 1 establish a reusable visual system rather than one-off page CSS?
2. Does the Today screen feel like a working product surface rather than a landing page?
3. Does the structure make Round 2 capture interactions straightforward to add?

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| Use Vite + React + TypeScript | The repo has no existing stack; this gives a fast frontend foundation with typed components and a simple dev server. |
| Use CSS custom properties for design tokens | Keeps the comic-line visual system centralized and easy to refine. |
| Keep Round 1 data mocked | Round 1's goal is a stable product skeleton; real persistence belongs in later rounds. |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
| apply_patch context mismatch while updating old plan | 1 | Re-read current task_plan.md and replaced it with the active development plan. |
| Playwright package available but Chromium executable missing | 1 | Install Playwright Chromium runtime, then retry screenshots. |
| Bottom navigation visually covered storyboard content | 1 | Changed shell layout to topbar + scrollable main + non-overlapping bottom nav. |
| Headless browser exposed SpeechRecognition but returned no result | 1 | Added timed voice fallback so the save button becomes available. |
| Browser segmentation failed on SVG mock input | 1 | Rasterized source images to PNG before calling the background-removal model. |

## Notes
- Round 1 acceptance comes from TODO.md under "工程初始化与设计 Token".
- Continue updating TODO.md as each round completes.
