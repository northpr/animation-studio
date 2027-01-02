# Model kit: Niji, Kumo and Sunny

The dogs are made only by scripts: no bought or generated models, no hand sculpting.

    cd planet && npm ci
    cd model-kit
    ./make.sh                 # niji, kumo, sunny -> work/<dog>.glb, about a minute
    cp work/{niji,kumo,sunny}.glb ../models/

Needs Blender 5.3 (`BLENDER=<program>` picks another path) and ImageMagick. With those, `niji.glb` and `sunny.glb` come out byte for byte as in `models/`, and so does `kumo.glb`.

| File | What it does |
|---|---|
| `scripts/dogs.py` | Each dog as soft shapes (signed distance), measured from its side drawing: 1000 drawing pixels = 1 unit, x forward, z up. Also colours, painted lines, bandana, joints, proportions. |
| `scripts/build.py` | Melts the shapes into one skin, adds Kumo's curls, reduces the triangles, unwraps, paints the flat colours, joins the parts. |
| `scripts/rig.py` | One skeleton with the same bone names for every dog (Sunny has six more); weights come from the shapes. |
| `scripts/clips.py` | The clips as functions of time, feet placed by inverse kinematics. |
| `scripts/run.sh <dog> [static]` | One Blender run, `work/<dog>-raw.glb`. |
| `pack.mjs` | Palette texture, fewer keys, meshopt. |
| `brow.mjs` | Repaints Kumo's brow curls, after packing. |

The eyes are bones: `eye` (open dot) and `arc` (happy arc) are scaled in and out, so always play a clip. The card draws the flat look and dark outline itself (`../toon.js`); a plain GLB viewer shows ordinary shading.

## Another dog

1. In `scripts/dogs.py`: another dachshund is a small class on top of `Dachshund` (see `Niji`). Another curly dog starts from a copy of `Kumo`. A new build needs its own `prims`, `J` (joints), `mouth_poly`, `eyes` and `cl_` bandana lines. Add it to `DOGS`.
2. `scripts/run.sh <dog> static`, compare with the reference, repeat until the standing dog is right.
3. `gait` in the class gives it walk, dash and shake; `bows=True` the play bow. Leave `skin_bandana` off, so that a card can change the bandana colour.
4. `./make.sh <dog>`, then see "Add a pet" in `../README.md`.

A dog that belongs to somebody else stays out of git: keep its class and references outside the repo and its model in `../private/models/`.
