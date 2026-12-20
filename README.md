# Permaculture Hex Grid Design Map Editor

**[Launch the live Hex Map Editor on Permaculture Works →](https://permaculture-works-website.dillonmichaellee.workers.dev/tools/hex-map)**

A single-file HTML application for creating professional permaculture garden design maps using a hex grid system. Perfect for Permaculture Design Course students, professional designers, and home gardeners.

## Features

- **Hex Grid Editor**: Configurable grid system for precise plant placement
- **Plant Data Management**: Track common name, Latin name, planting/harvest dates, mature height, and canopy diameter
- **Multiple Hex Types**: Mark hexes as plants, structures, or pathways
- **Image Overlay**: Import Google Maps/Earth screenshots for accurate site planning
- **Export/Import**: Save and load your designs as JSON files
- **Responsive Design**: Works seamlessly on phones, tablets, and computers
- **Professional Output**: High-quality screenshots for design proposals

## Built-in PermaGrid dictionary

The single-file editor starts with the exact [PermaGrid v2.4 CSV](import-to-update/PermaGrid_Hex_Grid_IDs_v2.4_with_colors.csv): 166 type-specific IDs and colors (134 plants, 8 structures, 17 paths, 7 water features). No CSV upload or network connection is required. Importing a custom CSV replaces the active dictionary; use **Restore defaults** to return to the built-in one. Unknown IDs retain the existing fallback color behavior. Per-tile color overrides still take precedence. When updating the source CSV, also regenerate the embedded `DEFAULT_DICTIONARY_CSV` string in `index.html`; browser QC checks exact equality.

## Import a property boundary image

Copy the aerial PNG from the Permaculture Works property boundary tool, then click **Paste map image** in the map toolbar or **Paste boundary image** under Background Map. The editor centers and locks the image without replacing painted hexes; the default grid radius is 30 (2,791 cells), and clipboard import scales the image for at least roughly 48 hex-center spacings along its long edge when scale limits permit (subject to the existing 0.1–4 background scale limits) and expands the grid to cover its corners when needed; confirm before replacing an existing background. Ctrl+V outside text fields also accepts PNG images. If your browser blocks clipboard access, download the PNG and use the Background Map file picker. The background scale slider preserves the image's existing center in grid coordinates, including manually positioned images. Cursor-anchored wheel scaling remains available in Move background image mode. The image contains the original boundary and scale bar, but does not set a real-world hex size automatically. Nothing is uploaded to the editor server by this feature.

## Design defaults

New maps start with radius 30, 28-unit hexes, 50% camera zoom, 100% background opacity, 40% grid line opacity, 80% hex fill opacity, background locked and IDs visible. Background scale starts at 3; PNG file upload and clipboard import share adaptive fitting (scale can differ from 3 to maintain useful tile coverage and limit oversized grids). The toolbar collapses on image import so the map is immediately usable. Existing JSON projects retain their saved settings. Pixel images alone do not establish physical metre spacing.

## Quick Start

1. Clone or download this repository
2. Open `index.html` in any modern web browser
3. Start designing your permaculture garden!

## Usage

### Basic Workflow

1. **Configure Grid**: Set your grid dimensions in the settings panel
2. **Select Hexes**: Click or tap hexes to select them
3. **Add Plant Data**: Fill in the plant information form for selected hexes
4. **Mark Structures/Pathways**: Use the type buttons to mark non-plant hexes
5. **Import Background**: Drag and drop a site image or use the upload button
6. **Export Design**: Save your work as a JSON file for later editing

### Keyboard Shortcuts (Desktop)

- `Ctrl/Cmd + S`: Save design
- `Ctrl/Cmd + O`: Open design
- `Ctrl/Cmd + Z`: Undo
- `Ctrl/Cmd + Shift + Z`: Redo
- `+/-`: Zoom in/out
- `Space + Drag`: Pan canvas

### Mobile Gestures

- **Pinch**: Zoom in/out
- **Drag**: Pan canvas
- **Tap**: Select hex
- **Long Press**: Context menu

## File Format

Designs are saved as JSON files with the following structure:

```json
{
  "version": "1.0",
  "gridConfig": {
    "width": 20,
    "height": 20,
    "hexSize": 30
  },
  "hexes": {
    "0,0": {
      "type": "plant",
      "plantData": {
        "commonName": "Tomato",
        "latinName": "Solanum lycopersicum",
        "plantingDate": "2024-04-15",
        "harvestDate": "2024-08-15",
        "matureHeight": { "value": 6, "unit": "ft" },
        "canopyDiameter": { "value": 2, "unit": "ft" }
      }
    }
  },
  "overlay": {
    "image": "data:image/...",
    "x": 0,
    "y": 0,
    "scale": 1,
    "opacity": 0.5,
    "locked": false
  }
}
```

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Project Structure

```
permaculture-hex-editor/
├── index.html              # Main application (single file)
├── README.md               # This file
├── docs/
│   ├── CREATIVE_BRIEF.md   # Project vision and requirements
│   ├── AGILE/              # Agile project management docs
│   └── AGENTS/             # Agent role documentation
└── examples/               # Example design files
```

## Contributing

This project uses an agile development methodology with automated agent roles. See the `docs/` folder for project management documentation.

## License

MIT License - feel free to use and modify for your permaculture design needs!

## Credits

Designed for Permaculture Design Course students and practitioners. Inspired by Andrew Millison's teachings and Oregon State University's permaculture program.

## Planting records for Living Geometry

Open **Selection → Plant records** after selecting a planted cell. Choose the plant, edit the values, then save. Multi-slot paint preserves the first entry. Up to 64 independent entries fit per cell. Six wedges and a center marker show seven entries, with a count for overflow. Use the picker for the complete list. Copying creates new identities and removes absolute positions and the previous light estimate. Export JSON for lossless transfer. CSV remains the legacy dictionary.

The optional planting-v1 extension keeps permahex-map-v2 compatible. Older applications can lose extra slots and metadata on save. Use the matching builds. See [the data contract](data/README.md).

## Premium Features branch

Run `python build.py demo` for the editor with portable records and `python build.py premium` to include the planting schedule, price totals and CSV ledger below Selection. Each emits a separate standalone index.html under dist. Distribution is by edition. Public source remains available. No key or secret is embedded. The matching Garden build uses this branch's catalog and validator.

For a map started in Hex, set **Ground radius per hex** under Import / Export Map and use pointy orientation before exporting. This controls physical spacing separately from screen pixels. Scale changes to a map containing exact coordinates must be made in Garden. Generated planting strips carry a designFeature marker to keep their painted cells out of the individual plant ledger.
