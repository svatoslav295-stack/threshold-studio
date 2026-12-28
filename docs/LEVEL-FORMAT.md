# Threshold level JSON — version 1

A level is a JSON object with a rectangular grid of 7–49 rows and columns.
Coordinates are zero-based `x, y`; the notes dictionary uses `y:x` keys.

| Tile | Meaning |
|---|---|
| `#` | Concrete wall |
| `B` | Brick wall |
| `Y` | Wallpaper wall |
| `.` | Walkable floor |
| `S` | Player spawn |
| `X` | Extraction exit |
| `F` | Required power cell |
| `N` | Readable note |
| `E` | Patrol entity |
| `L` | Ceiling lamp |

The outer border is solid. One spawn and one exit are mandatory. A scenario
may contain 0–12 power cells and 0–8 entities. Every objective and placed
entity must be connected to the spawn by four-direction floor movement.

The optional metadata includes title, author, theme (`industrial`, `liminal`,
`archive`), intro, objective, notes and enemySpeed (0.5–3).
See the files in `examples/` for complete valid examples.

For developers, `require('./src/core.js')` exposes the shared core API:
generate, blank, validate, parse, csv, bfs, path, points, random and tile metadata.
