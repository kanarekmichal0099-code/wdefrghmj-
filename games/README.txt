TNT Sandbox - textured edition

Open index.html (all textures are embedded, no server needed; three.js/FontAwesome still load from the CDN as before).

textures/blocks        64x64 tile for every block id (NN_name.png)
textures/blocks_atlas_8x8.png   512x512 atlas used by the game (tile = id%8, id/8)
textures/items         64x64 hotbar icons in hotbar order
textures/bombs         64x64 skins for thrown/placed bombs and the RPG rocket
textures/npc           64x64 skins for people (tinted at runtime), animals and birds

Edited PNGs are not read from disk at runtime: re-run the embed step (or paste new base64 into window.TEX at the top of index.html).
