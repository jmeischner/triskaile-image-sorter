# Triskaile Image Sorter

CLI to scan a fixed folder structure, deduplicate JPEGs by content hash, flatten to an output directory, and generate/update a CSV.

## Setup

```bash
npm install
```

## Build

```bash
npm run build
```

## Usage

```bash
node dist/cli.js --input /path/to/input
```

Default output:
- `flattened_<input>` next to the input directory
- `images/` inside that folder
- `images.csv` next to `images/`

Dry-run:

```bash
node dist/cli.js --input ./input --dry-run
```

Move mode:

```bash
node dist/cli.js --input ./input --mode move
```

### Notes
- Only .jpg/.jpeg files are processed (case-insensitive).
- Deduplication is by SHA1 of file bytes; only one CSV row per hash.
- Duplicate sources are stored as `path1 | path2 | ...` in the CSV.
