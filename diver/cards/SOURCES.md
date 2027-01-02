# Where the shapes come from

Only public-domain or CC0 material is in this folder.

| File | What | Source | Licence |
|---|---|---|---|
| `body.bin` | The body: mesh, 61 bones, weights, three levels of detail, three morphs (woman, heavy, strong) | MakeHuman base mesh `base.obj`, `default.mhskel`, `default_weights.mhw` and the `macrodetails` targets, from https://github.com/makehumancommunity/makehuman (folder `makehuman/data`) | CC0 1.0. Read in the project's `LICENSE.md`, part C: base mesh, targets and other assets are released under CC0 1.0 Universal. The skeleton and weights files carry `"license": "CC0"` themselves |

`body.bin` is made by `tools/bake_body.py` from those files. The tool folds the bones, cuts the feet off, and thins the mesh with pyfqmr (a tool only, nothing of it is in the file).

All kit (cylinder, regulator, BCD, fins, mask, computer, gauge) is built here from plain shapes, modelled from knowledge of the products and their published dimensions; no photographs were fetched. No logos, no brand lettering.
