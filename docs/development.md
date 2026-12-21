# Working on Mistfall Live

[English](../README.md) · [Русский](../README.ru.md)

## Host the wallpaper

Copy the root `index.html` to a static host. It contains the renderer, character, animations and textures. The host must serve HTML and allow inline JavaScript, data images and blob URLs. The wallpaper also opens directly from disk.

## Rebuild

Use Node.js 22 or newer and npm. Keep the tracked `index.html` in place. The build reuses the JSON asset block inside it. If that file is missing, restore it from Git before rebuilding.

- [scene.js](../src/scene.js) handles input, character animation, lighting and camera movement.
- [spirits.js](../src/spirits.js) draws the Requiem effects.
- [template.html](../src/template.html) supplies the page shell.
- [package/](../package/) holds player settings, thumbnail and notices.

~~~sh
npm ci
npm run build
~~~

Commit the updated `index.html` and `downloads/Mistfall-Live.zip` with the source changes. The ZIP puts both players’ metadata at its root. Keep the repository preview GIF out of the wallpaper archive.

## Check the build

With Python, Playwright for Python and Microsoft Edge installed, run `python smoke.py`. The test extracts the ZIP, checks the embedded HTML against the root file, runs the combo offline, and opens a nested HTTP path in a portrait viewport.

For a player test, import the ZIP in Lively or the extracted HTML in Wallpaper Engine. Check that mouse movement turns the head, alternating clicks change sides, the taunt returns to idle and the settings change brightness and sensitivity.
