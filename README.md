# Mistfall Live · Shadow Fiend

[**Download the wallpaper ZIP**](downloads/Mistfall-Live.zip?raw=true) · [Single HTML file](index.html?raw=true) · [Русская инструкция](#установка)

![Shadow Fiend on black](package/preview.jpg)

Move the pointer to guide Shadow Fiend's gaze. Click or tap three times to cast the near, medium and far Shadowraze. The left or right half of the screen sets the direction of each hit, even during a quick combo. Requiem of Souls and Fiendish Swag follow automatically.

## Install

Download **Mistfall-Live.zip** above. If GitHub opens a file page, choose **Download raw file**. GitHub's **Code → Download ZIP** includes the development project. The wallpaper archive is inside its downloads folder.

| Player | How to open |
| --- | --- |
| Browser | Extract the ZIP and open **index.html**. No server, npm or network required. |
| Wallpaper Engine | Extract into a separate folder. Open **Wallpaper Editor → Create Wallpaper** and select **index.html**. Keep the included project.json alongside it and test mouse input on an empty area of the desktop. |
| Lively Wallpaper | Import **Mistfall-Live.zip** directly. LivelyInfo.json is at the archive root. |
| Other web wallpaper players | Select index.html in a player with JavaScript, WebGL 2 and pointer input. Video-only players cannot run the interactive version. |
| Static hosting | Upload index.html to any directory that serves HTML and allows inline scripts, data images and blob URLs. Use HTTPS for public hosting. |

The wallpaper is silent. If clicks do nothing, enable mouse forwarding in the player. A current GPU-accelerated browser with WebGL 2 is required. Some desktop players intercept clicks on icons.

## Установка

[**Скачать обои**](downloads/Mistfall-Live.zip?raw=true). Если откроется страница файла, нажмите **Download raw file**. В полном архиве репозитория обои лежат в папке **downloads**.

- **Браузер** — распакуйте архив и откройте **index.html**. Интернет не нужен.
- **Wallpaper Engine** — распакуйте в отдельную папку, откройте редактор, нажмите «Создать обои» и выберите **index.html**.
- **Lively Wallpaper** — импортируйте сам **Mistfall-Live.zip**.
- **Другие приложения** — выберите **index.html**. Нужна поддержка JavaScript, WebGL 2 и передачи нажатий мыши.

Проведите курсором по рабочему столу. Три клика запускают три Shadowraze, затем Requiem и насмешку. Нажимайте слева или справа от центра экрана, чтобы выбрать направление каждого удара. Если клики не проходят, проверьте передачу ввода мыши в приложении и нажмите на свободном месте рабочего стола.

## Web settings

Append the following query string to the page address to tune performance or brightness.

~~~text
index.html?fps=30&fire=0.8&sensitivity=1.1
~~~

| Option | Default | Range |
| --- | --- | --- |
| fps | 60 | 30–120 |
| fire | 1 | 0–1.5 |
| sensitivity | 1 | 0–1.4 |

## Development

Use Node.js 22+ and npm. The tracked index.html contains the model, rigs and textures in an embedded JSON block. Keep it in place when rebuilding. Edit src/scene.js, src/spirits.js or src/template.html, then run

~~~sh
npm ci
npm run build
~~~

This regenerates index.html and downloads/Mistfall-Live.zip, including metadata from package/. Commit both outputs when changing the scene. The optional smoke test needs Python, Playwright and Microsoft Edge. Run python smoke.py to check an offline combo and a nested HTTP deployment.

## Credits

Unofficial fan project featuring Shadow Fiend from Dota 2. Game assets belong to Valve and their respective owners. [Credits](package/CREDITS.txt) · [Three.js](package/LICENSE-three.txt)
