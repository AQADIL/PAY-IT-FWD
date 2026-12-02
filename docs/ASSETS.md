# Illustration provenance

The product uses an original hourglass character, **Fwd**, generated with OpenAI ImageGen. No stock photographs or copied third-party mascots are included. Generated artwork is not evidence of real members or activity.

The v2 identity replaces the former green palette with charcoal, warm white and tangerine. PNG masters and optimized WebP assets are included in `frontend/public`. The small reactive character in `ui.tsx` is an authored vector companion, using the same hourglass idea for interface states.

## fwd-forward

Files: `fwd-forward.png`, `fwd-forward.webp`.

Reference: the project's earlier generated hourglass character; no external identity reference. Transparent background requested. Exact prompt:

> Use the referenced hourglass characters as identity reference: same friendly hourglass anatomy, oval eyes, tiny smile, rubber hose arms and oversize shoes. Redesign palette for PAY IT FWD's new bold editorial identity: charcoal black frame, warm white glass, brilliant tangerine orange sand, orange soles, warm white edge accents, absolutely NO green or lime. A sophisticated playful screenprinted cartoon with crisp confident silhouette, extremely subtle grain, no glossy generic 3D. No text, no letters, no numbers, no logos. Entire character fully visible with margins; transparent background, clean alpha, no background scene. Wide landscape hero illustration. A large Fwd character on the right leans forward enthusiastically passing a bright orange circular time token to a small matching character on the left that reaches up for it. Strong diagonal momentum, joyful helpfulness, premium original character design. One large simple curved orange arrow behind the pair grounds the paying-forward story. Orange, charcoal and warm white only.

## fwd-guide

Files: `fwd-guide.png`, `fwd-guide.webp`.

Reference: the project's earlier generated hourglass character; no external identity reference. Transparent background requested. Exact prompt:

> Use the referenced hourglass characters as identity reference: same friendly hourglass anatomy, oval eyes, tiny smile, rubber hose arms and oversize shoes. Redesign palette for PAY IT FWD's new bold editorial identity: charcoal black frame, warm white glass, brilliant tangerine orange sand, orange soles, warm white edge accents, absolutely NO green or lime. A sophisticated playful screenprinted cartoon with crisp confident silhouette, extremely subtle grain, no glossy generic 3D. No text, no letters, no numbers, no logos. Entire character fully visible with margins; transparent background, clean alpha, no background scene. Square standalone character illustration for onboarding. One Fwd character sitting casually on the corner of a solid orange rectangular block, one hand pointing to the right toward a form outside the image, other hand on lap, friendly attentive expression. Character and block only, full shoes visible. Designed to peek from a functional interface panel.

## fwd-plan

Files: `fwd-plan.png`, `fwd-plan.webp`.

Reference: the project's earlier generated hourglass character; no external identity reference. Transparent background requested. Exact prompt:

> Use the referenced hourglass characters as identity reference: same friendly hourglass anatomy, oval eyes, tiny smile, rubber hose arms and oversize shoes. Redesign palette for PAY IT FWD's new bold editorial identity: charcoal black frame, warm white glass, brilliant tangerine orange sand, orange soles, warm white edge accents, absolutely NO green or lime. A sophisticated playful screenprinted cartoon with crisp confident silhouette, extremely subtle grain, no glossy generic 3D. No text, no letters, no numbers, no logos. Entire character fully visible with margins; transparent background, clean alpha, no background scene. Square standalone character illustration for a plan-making helper. One Fwd character thoughtfully studying a blank folded warm white paper map held in hands. A small orange compass star on the page, no text or drawn UI. Engaged curious expression, one foot raised, active friendly pose. Character only, fully visible, clean transparent background.


## Scroll-controlled hourglass

`frontend/src/Hourglass.tsx` builds the hourglass directly from Three.js geometry: lathed glass, metal caps and rods, volume-derived sand surfaces and scroll-driven grain points. It uses the library's RoomEnvironment for local procedural lighting. No third-party model, HDR image, footage or generated raster was added for this object. The existing original Fwd illustrations remain unchanged.
