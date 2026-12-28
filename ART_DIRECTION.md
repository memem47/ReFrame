# RE:FRAME HQ sprite pack v2

75 transparent PNG assets, embedded in src/hq-embedded.js as data URLs, with no external download. Drawn variants for blade, gun, shield, armor and accessory; six original unarmed bodies, 11 enemy body variants, machine armor and turret gun, 32 direction/idle/walk frames and 4 slash frames. Enemies with a baked-in gun only use those sprites when gun is equipped; duplicate gun overlay is suppressed. Equipment remains a separate layer except the baked weapon on these enemy variants.

The game uses high-resolution modular composition in map, player panel, reward comparison and combat. Four slash frames play for the standard blade-only loadout; other loadouts use existing action-specific transforms to avoid disappearing gear. The gallery (sprites.html) previews all 4 directions and idle/walk/slash frames, plus gear combinations. Directional equipped walking and custom gear attack frames are not implemented.

The original SVG remains a decoding fallback. The old installer is now informational only. No changes to battle stats, generation or rules.

## v3: standing portraits
39 additional PNGs from the original generated full-resolution art are bundled in standing-assets-0/1/2.js. All game views use standing-art.js. Artist-drawn complete poses are selected first for standard gear, and remaining gear is attached with aspect-preserving overlays; all combinations are not individually illustrated. Old animations remain archived, not used during combat. The gallery uses the same standing renderer as the game.

Complete rifle and full-armor portraits intentionally retain the same drawn design across visual ranks to preserve the integrated pose; additional independent parts still use rank variants.

## v3.1: whole-portrait combat effects
Large standing portraits and facing are retained. Previous action-dependent transforms and effects are restored (1000ms motion, 850ms result, auto advance, click/Escape skip). No frame-swapping or new art. Reduced-motion setting disables motion and shortens the initial phase.
