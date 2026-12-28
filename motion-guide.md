# Motion and UI guide

Use the images as a reference for visual style, spacing and motion only.
Do NOT reuse their logo, brand name, copy, product screenshots, partner logos, aircraft artwork or exact layout.
Times are approximate, read from the video. Easings are suggestions that match the look.

## Style
- Canvas #F3F2F5, cards #FBFBFB, hero #020112, dark card #100E26
- Dark banner gradient #2D2C3D to #181728
- Primary accent violet #7629F7, small secondary accent green for labels and positive data
- Clean neutral sans (Inter-like), medium weight, tight headline leading, centred sections, lots of white space
- Small button radius, medium card radius, very soft shadows
- Signature detail: angled "notch" cut into the hero's bottom edge, repeated as a hairline divider
- Rhythm: dark hero > light sections > one dark card or banner > light close

## Motions
Default ease: cubic-bezier(0.22, 1, 0.36, 1). Each plays once at about 20% in view, unless noted.

1. Headline word reveal: each line is a mask (overflow hidden). Words move translateY(110%) to 0, 0.5s each, 0.12s stagger. No fade.
2. Body text: opacity 0 to 1, y 16px to 0, 0.5s, starts about 0.3s after the headline starts.
3. Hero load: panel fades and scales 0.92 to 1 over 0.8s > nav fades > headline words > body > buttons slide in from the right > hero image fades up last, over 0.8s.
4. Feature cards: fade, y 40px to 0, 0.6s, 0.12s stagger left to right.
5. Card data: bars grow scaleY from the bottom, the line draws point to point (stroke-dashoffset), number and tick meter count. About 2s, slow and subtle.
6. Product demo panel: fade and scale 0.9 to 1, 0.7s. Its inner bars then grow left to right, 0.1s stagger.
7. Tab switch: underline slides 0.3s > old headline exits up through its mask 0.25s > panels crossfade, new one scales 0.92 to 1, 0.5s > new headline words reveal > list rows drop in one by one.
8. Logo grid: opacity 0 to 1, 0.4s, 0.06s stagger, row by row.
9. Dark banner: scale 0.8 to 1 with fade, 0.6s. Text reveals, then badges fade in one by one, 0.12s stagger.
10. Closing CTA: illustration rises > round badge travels to its centre and scales 0.3 to 1 > lines spread outward from the centre > button scales 0.55 to 1.
11. Glow pulse: soft violet dots travel outward along the lines, about 2.5s, loop, linear.
12. Footer: columns fade up left to right, 0.1s stagger, newsletter last.

## Build notes
- GSAP + ScrollTrigger + SplitText, or Framer Motion (whileInView, staggerChildren). Lenis for smooth scroll.
- Animate only transform and opacity. SVG strokes are the exception.
- prefers-reduced-motion: show everything at once, no loops.
- The rounded window growing on a lavender background is the video's presentation frame. Leave it out, or use it as an optional scroll effect.
- In the reference, the first tab stays violet after switching. Move the active text colour along with the underline.

## Prompt to paste with the frames
Build a responsive landing page for [MY BRAND], which does [WHAT IT DOES], for [AUDIENCE].
Use the attached frames only for visual style, spacing and motion. Do not copy their text, logos, artwork, screenshots or exact section layouts.
Use my accent colour [HEX], my own hero visual [DESCRIBE], and a different signature shape from the angled notch.
Follow motion-guide.md for animation, and include mobile and reduced-motion versions.
