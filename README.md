# Apple Journal Converter
A simple tool built using JavaScript, designed to transform the standard export from Apple Journal into a better-styled structure.

## How to Use
Simply upload your `Entries/` directory to convert!

```
- AppleJournal/
  - Entries/      <- This one
  - index.html
  - Resources/
```

## Why I Built This?
When I'm exporting my entries in the app, 
I noticed that the export was terrible, 
with outdated tags and broken layout, 
so I decided to fix that myself by building a formatter.

## What it Does
- **Removes all images and videos** to prevent layout and broken-reference issues (be sure to back up your `Resources/` directory separately)
- Deduplicates links and moves them to the bottom
- Fixes improperly closed tags
- Slightly increases text size
- Softens bold text (from `font-weight: 700` to `600`)
- Changes list markers using `-` to `square`
