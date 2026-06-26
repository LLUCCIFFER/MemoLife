# Findings & Decisions

## Requirements
- Product name: MemoLife.
- Core style: minimal comic line art, lively, cute, and emotionally sticky.
- Input: record daily fragments by text, voice, images, or mixed media.
- AI diary: generate a vivid daily diary from that day's records so future review instantly recalls fun moments.
- AI plog: generate Instagram-style visual journal images from photos and feelings; style options include cutout-outline, unified color filter, text-commentary layouts, and more; final image must be savable.
- Interaction: playful, cute, and encouraging enough to sustain usage.
- Deliverables: optimized PRD.md, DESIGN.md, TODO.md in repository root.
- Include competitor analysis and round-by-round development tasks.

## Existing Draft Summary
- PRD.md already defines MemoLife as "fragment recording + AI story reconstruction + visual journal generation."
- Existing MVP: text/voice/image/mixed input, daily story diary, timeline reconstruction, emotion-enhanced writing, Instagram-style plog, and day/month/topic review.
- Existing exclusions: social system, comments, complex tags, Notion-style editor.
- Existing acceptance targets: capture under 3 seconds, diary generation under 10 seconds, plog generation under 20 seconds, D7 retention above 40%.
- DESIGN.md currently suggests journal + Instagram + glassmorphism, but the user now prefers minimal comic line style, so the visual direction should shift away from generic glassmorphism.

## Research Findings
- Day One: emphasizes low-friction journaling, unlimited text entries, prompts, search, encryption, media attachments, quick start actions, streaks, "On This Day", location/map, export, and cross-platform sync. Gap for MemoLife: not positioned around automatic narrative reconstruction or plog image generation.
- Journey: supports photos, videos, audio, rich editor, locations/weather, and GPT/Odyssey AI reflection. Gap for MemoLife: AI is framed more as reflection/chat, not a daily story engine plus visual hand账 generator.
- Diarium: strong cross-platform private diary with photos, videos, audio, files, rich text, locations, tags, dictation, "On this day", and simple date-based writing. Gap for MemoLife: robust utility but less playful, less visual-output oriented.
- Apple Journal: uses on-device journaling suggestions that group outings, photos, workouts, media, contacts, significant locations, and moods; supports prompts, insights, streaks, and iCloud sync. Gap for MemoLife: excellent suggestion layer, but no distinct comic-line identity or plog export workflow.
- MOODA: cute diary/mood product with a cozy room metaphor, daily emotions, analog notes/photos, and friends. Gap for MemoLife: strong emotional habit design, weaker AI reconstruction and visual publishing pipeline.
- Grid Diary: reduces blank-page anxiety with a grid of customizable prompts, tags, and categories. Gap for MemoLife: structured reflection, less spontaneous multimodal capture.
- Canva/Picsart/Meitu: strong visual creation tools with templates, collage, background removal/cutout, filters, effects, stickers, and export. Gap for MemoLife: powerful editing but not anchored in personal diary memory or daily emotional context.
- Lapse/Retro: photo-journal and close-friends memory products lean into authenticity, recaps, and lower-pressure sharing. Gap for MemoLife: useful inspiration for authentic memory capture, but MemoLife MVP should avoid social pressure and stay personal-first.
- Competitor opportunity summary: Diary apps own "private archive"; prompt apps own "what should I write"; photo tools own "make a pretty image"; mood apps own "cute daily ritual". MemoLife should own "turn today's messy little moments into a memorable story page and a saveable comic/plog artifact."

## Technical Decisions
| Decision | Rationale |
|----------|-----------|
| Documentation language will be Chinese | User request is Chinese and product docs are for the same context. |
| Prioritize mobile-first product flows | Daily quick capture, photos, voice, and share/save workflows are naturally mobile-first. |

## Issues Encountered
| Issue | Resolution |
|-------|------------|

## Resources
- Local PRD: D:/DEMO/MemoLife/PRD.md
- Local design draft: D:/DEMO/MemoLife/DESIGN.md
- User referenced frontend-design SKILL: https://github.com/anthropics/skills/tree/main/skills/frontend-design
- Day One: https://dayoneapp.com/
- Day One media/quick start references: https://dayoneapp.com/guides/getting-started-with-day-one/adding-media-in-day-one/ ; https://dayoneapp.com/releases/new-customizable-quick-start-plus-new-day-one-labs-features/
- Journey: https://journey.cloud/ ; https://blog.journey.cloud/tag/announcement/
- Diarium: https://diariumapp.com/en
- Apple Journal: https://support.apple.com/guide/iphone/write-in-your-journal-iph9824e83ce/ios ; https://www.apple.com/legal/privacy/data/en/journaling-suggestions/
- MOODA App Store: https://apps.apple.com/kh/app/mooda/id6449689589
- Grid Diary: https://griddiaryapp.com/
- Canva cutout/collage: https://www.canva.com/features/cutout-image/ ; https://www.canva.com/create/photo-collages/
- Picsart/Meitu visual tools: https://picsart.com/ ; https://www.meituxiuxiu.com/
- Lapse/Retro: https://www.lapse.com/ ; https://apps.apple.com/us/app/retro-photos-with-friends/id6443709020
- OpenAI Responses API reference: https://platform.openai.com/docs/api-reference/responses/create
- IMG.LY background removal package: https://www.npmjs.com/package/@imgly/background-removal

## Visual/Browser Findings
- Frontend-design SKILL stresses a subject-specific visual identity, deliberate palette/typography/layout, one memorable signature element, restraint, copy consistency, mobile/responsive quality, keyboard focus, reduced motion, and critique before/after building.
- For MemoLife, the signature element should be "daily comic strip / memory storyboard": each capture becomes a small comic panel, and the day resolves into a diary page plus plog poster. This is more distinctive than generic pastel cards or glassmorphism.
- Round 7 recall testing confirmed the Memories page should not collapse into a utilitarian archive: keyword search, topic filters, heat calendar, On This Day, and export actions remain easier to understand when each result keeps storyboard thumbnails plus diary/Plog status.
- Round 8 interaction testing confirmed the habit layer should stay supportive rather than managerial: streaks work as small status cards, while AI follow-up questions and evening整理 entry points feel less pressuring when phrased as optional ways to enrich the page.
- Round 9 data-control testing confirmed generated content should be treated as derived data: deleting a source fragment clears same-day AI diary/Plog drafts, while undo restores both the raw fragment and generated-content snapshot. This makes privacy behavior more predictable.
- Post-Round 9 quality pass found that diary tone generation needs structural differences, not just a different opening line. Each tone now changes title logic, summary format, body rhythm, quote, and emotion tail.
- Post-Round 9 Studio testing confirmed the Plog surface must behave like a complete workbench: Today should route into it, Studio should allow material selection and supplemental upload, save should both download and update the day's saved Plog history, and mobile widths must avoid horizontal overflow.
- Follow-up feedback showed that "different style" can still feel worse if it becomes too explicit. The diary generator should use subtle writing tendencies, not obvious genre labels in every sentence.
- Follow-up testing confirmed persistence is a product requirement, not a convenience: edits to records, generated diaries, Studio drafts, selected styles/materials, uploaded images, and saved Plog outputs must survive refresh.
- The cutout style should look materially different from a framed photo. The current MVP uses a sticker-like non-rectangular mask, white outline, black line, shadow, and cover-image priority to approximate cutout behavior without a full AI background-removal model.
- 2026-06-26 update: diary generation now has a real AI path through configurable OpenAI-compatible settings, but must keep a visible local fallback for missing keys or failed requests.
- 2026-06-26 update: Studio refresh-copy needs a variant state, because deterministic copy derived from the same fragments can make the button appear broken even when logic runs.
- 2026-06-26 update: cutout should use actual subject segmentation where possible. Browser-side segmentation protects photos from upload, but it introduces large model/WASM assets and a first-run wait.
- 2026-06-26 update: `@imgly/background-removal` should be treated as an MVP prototype dependency; confirm license/commercial fit before production release or replace with an owned/commercial segmentation service.
