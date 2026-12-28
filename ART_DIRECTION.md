# Target sprite artwork (reference sheet)
The reference is a design target, not a complete animation atlas.
- Six base models: android, soldier, turret, light, heavy, boss.
- Five modular gear categories. Optional actual drawn alternatives: <name>-v1.png, -v2.png, -v3.png. When absent, the original PNG is recolored; certain weapon sizes also vary. Base PNGs are still installed from the separate HQ ZIP.
- Gear visual variant derives deterministically from assetId rank. Enemy palette derives from node and gear; it does not change combat parameters.
- Battle motion is currently stepped transforms for slash, fire and guard; independent actor motion. This is NOT a hand-drawn walk/attack animation or a full directional sprite atlas.
- Next art work: draw matched independent transparent variants, front/side/back/diagonal idle and action frames, and per-pose attachment anchors. Do not extract text or UI borders from the reference.
