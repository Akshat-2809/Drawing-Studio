# Drawing Studio

Welcome to Drawing Studio! This is a web-based drawing app made with p5.js. You can use lots of different tools to make digital art, including freehand, line, shapes, text, emoji, clipart, eraser, fill bucket, magnifier, import images, and even mirror drawing. There are also voice commands to make things easier!

## How to Use

1. **Download this folder.**
2. **Open `index.html` in your browser.**
3. **For best experience, use Google Chrome!** (Voice commands and some features work best in Chrome.)
4. Try out all the tools on the left side of the screen. You can draw, erase, add text, fill areas, zoom in, and more.
5. Use the color palette to pick colors, and the toolbox to switch tools.
6. You can save your drawing as an image, or clear the canvas to start over.
7. If you want, try the voice commands by clicking the microphone icon and saying things like "select freehand" or "clear canvas".
8. You can import images, add emojis or clipart, and use the magnifier for detailed work.
9. Mirror draw lets you create symmetrical art easily.

## Features
- **Loader function:** Animated loading screen for a smooth startup experience.
- **Freehand drawing:** Draw naturally with your mouse or touch.
- **Line tool:** Draw straight lines between two points.
- **Shape tool:** Make rectangles, ellipses, and more.
- **Spray tool:** Create spray-paint effects for textured art (from `helperFunctions.js`).
- **Text tool:** Add text anywhere on your canvas with font and size options.
- **Emoji tool:** Add emojis to your artwork for fun and expression.
- **Clipart tool:** Insert pre-made clipart images to enhance your drawing.
- **Eraser:** Remove parts of your drawing.
- **Fill bucket:** Fill closed areas with color, or fill the entire canvas.
- **Magnifier:** Zoom in for pixel-perfect details.
- **Import images:** Add photos or pictures to your canvas.
- **Mirror draw:** Draw with symmetry (horizontal or vertical).
- **Color palette:** Choose from a wide range of colors.
- **Voice commands:** Control tools and actions by speaking (works best in Chrome).
- **Save and clear buttons:** Save your artwork or start fresh.
- **Undo/Redo:** Easily undo or redo your last actions to fix mistakes or try new ideas.
- **Dark Mode:** Switch between light and dark themes for comfortable drawing at any time.
- **Responsive design:** Works on desktop and mobile devices.

## Voice Commands
- Click the microphone icon to activate voice commands.
- Example commands: "select eraser", "undo", "save image", "clear canvas".
- Make sure to allow microphone access in your browser.
- For a full list of commands, check the `VOICE_COMMANDS_GUIDE.md` file.

## File Guide
- `index.html` - Main HTML file
- `sketch.js` - p5.js setup and main logic
- `toolbox.js` - Handles tool selection
- `helperFunctions.js` - Utility functions (like save and clear)
- `voiceCommands.js` - Voice command logic
- `assets/` - Images for tool icons and clipart
- `css/` - Stylesheets
- Individual tool files:
  - `freehandTool.js`: Lets you draw freely with your mouse or finger, like a regular pen.
  - `lineToTool.js`: Draws straight lines between two points you click on the canvas.
  - `shapeTool.js`: Allows you to create some fantastic shapes such as rectangles,hearts star and many more.
  - `eraserTool.js`: Erases parts of your drawing by dragging over them.
  - `fillBucketTool.js`: Fills a closed area with the selected color, similar to paint bucket, also upon selecting The Entire fill option, filling the entire canvas.
  - `magnifierTool.js`: Zooms in on a part of your canvas for detailed editing.
  - `mirrorDrawTool.js`: Draws with symmetry, so your strokes are mirrored horizontally or vertically.
  - `emojiTool.js`: Lets you add emojis to your artwork for fun and expression.
  - `clipartTool.js`: Adds pre-made clipart images to your canvas.
  - `importTool.js`: Allows you to import images from your device and use them in your drawing.
  - `textTool.js`: Lets you type and place text anywhere on your canvas.
- `lib/` - p5.js library files

## Tips & Troubleshooting
- Use Chrome for best results, especially for voice commands and saving images.
- Try out all the tools to see what they do!
- On mobile, use landscape mode for more space.
- If something doesn't work, refresh the page or check browser permissions (especially for microphone and file access).
- If voice commands don't work, make sure your microphone is enabled and you are using Chrome.
- For large drawings, use the magnifier tool for more control.

Thank You.