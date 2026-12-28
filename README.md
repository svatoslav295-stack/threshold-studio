![Threshold Studio — open-source horror toolkit](assets/banner.png)

# Threshold Studio

**Design first-person horror environments in the browser.** Threshold Studio is an MIT-licensed, dependency-free toolkit for making grid-based, story-driven horror scenarios. Paint a level, author transmissions, place entities and power cells, validate the layout, then export a complete offline HTML game.

[Open the application](index.html) · [Level format](docs/LEVEL-FORMAT.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

> **Development status:** v0.1.0 prototype. The editor, procedural generation, level validation, CLI and playable first-person demo are included. This is a new project, not an established engine or a production-ready security-reviewed application.

## Explore the included environments

![Actual generated example layouts with suggested objective routes](assets/environments.png)

| Scenario | Size | Power cells | Entities | Theme |
|---|---:|---:|---:|---|
| The Forgotten Sector | 21 × 15 | 3 | 1 | Industrial concrete |
| Empty Offices | 17 × 13 | 2 | 1 | Faded wallpaper |
| The Cold Archive | 25 × 17 | 4 | 2 | Brick archive |

The Forgotten Sector is an original fictional story set beneath an abandoned industrial facility inspired by Kryvyi Rih. Recover the power cells, read maintenance notes and reach the extraction door while avoiding a roaming presence.

## Create a level

![Screenshot of Threshold Studio level editor](assets/editor.jpg)

- Start from an included scenario, an empty grid, or a deterministic seed.
- Paint walls, floors, spawn points, exits, power cells, notes, entities and lamps.
- Assign a title, creator, opening transmission, objective and custom note text.
- Check reachability and visualize a suggested route through the required cells.
- Playtest immediately, undo or redo map painting, and save a local browser draft.

The route overlay uses breadth-first search and a nearest-objective heuristic. It checks structural reachability, not whether the player can evade enemies, and is not guaranteed to be globally shortest.

## First-person playtest

![Screenshot of the first-person demo with the minimap open](assets/gameplay.jpg)

The engine includes a WebGL renderer and a Canvas raycasting fallback for browsers without WebGL. The demo has collision, flashlight, sprint stamina, proximity-based interaction, enemy patrol and pursuit, notes, power-cell collection and a locked extraction objective. The screenshot above shows the software fallback.

| Action | Desktop | Touch |
|---|---|---|
| Move | WASD / up and down arrows | Left joystick |
| Look | Mouse / drag / left and right arrows | Drag camera |
| Sprint | Shift | Run |
| Read / extract | E | Use |
| Toggle flashlight | F | Light |
| Toggle map | M | Map |
| Pause | Esc | Pause |

Audio consists of small synthesized gameplay effects; no external media or music is required.

## Export options

| Format | Contents |
|---|---|
| HTML | Self-contained application with the selected scenario embedded; no server required |
| JSON | Editable scenario data including tile grid, title, theme and story notes |
| CSV | Row-major collision grid; solid wall = 1, traversable tile = 0 |
| PNG | Map illustration, with the route overlay if enabled |

## Get started

Download the repository and open `index.html` in a modern desktop browser. Click **Level Studio** to edit or **Play demo** to explore. No account, API key, or npm installation is needed to use the browser app.

If you prefer a local server:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Command line

Use Node.js 20+ from the project directory.

```bash
# Generate a new scenario
node cli.js generate --seed SHIFT-17 --width 25 --height 17 --cells 4 --entities 2 --theme industrial --out shift.json

# Validate an example level
node cli.js validate examples/forgotten-sector.json

# Export an offline HTML game
node cli.js export examples/forgotten-sector.json --out sector.html

# Extract the collision grid
node cli.js csv examples/forgotten-sector.json --out walls.csv
```

Output files are never silently overwritten. Use a new output path.

## Source layout

| File | Purpose |
|---|---|
| `src/core.js` | Tile definitions, generation, validation, BFS, import and collision export |
| `src/renderer.js` | WebGL geometry, lighting and Canvas fallback |
| `src/app.js` | Studio, game state, input, AI, interactions and exports |
| `src/template.html` / `src/style.css` | Interface |
| `build.js` / `index.html` | Deterministic offline HTML build and generated output |
| `cli.js` | Node CLI |
| `examples/` | Editable sample scenarios |
| `tests/` | Automated tests |
| `assets/` | Original branding, generated level diagrams and real screenshots |

## Checks

```bash
npm run check
npm run build
```

The dependency-free Node test suite covers deterministic generation, 120 varied seed/settings combinations, path connectivity, invalid data, grid boundaries, objective routes and JSON/CSV round trips. The included GitHub Actions configuration runs syntax checks, tests and build verification.

Initial browser QA exercised the home screen, level editor, playable software renderer, movement, minimap and HTML download. Hardware WebGL, full gameplay completion and mobile devices still need broader testing.

## Roadmap

- Multiple connected floors and more flexible win conditions.
- Event triggers, dialogue branching and configurable entity types.
- Accessibility and mobile interaction improvements.
- Rendering optimizations, performance profiling and end-to-end browser tests.
- Interoperability with third-party map formats.
- Community-created scenarios and contribution guides.

## Contributing and hosting

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

To publish a browser demo, upload the repository files to GitHub, enable GitHub Pages from the `main` branch and root directory in repository settings, then add the resulting Pages URL to the repository's About section. The project does not currently depend on any hosted service.

## License

MIT — see [LICENSE](LICENSE). Original level data and project graphics are included under the same license.
