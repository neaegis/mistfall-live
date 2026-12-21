<h1 align="center">Mistfall Live</h1>
<p align="center">Shadow Fiend · Demon Eater<br>Interactive 3D wallpaper for your desktop</p>

<p align="center">
  <a href="./downloads/Mistfall-Live.zip?raw=true"><strong>Download wallpaper · ZIP · 9.6 MiB</strong></a>
  &nbsp; / &nbsp;
  <a href="./README.ru.md">По-русски</a>
</p>

<p align="center">
  <img src="./docs/mistfall.gif" width="704" alt="Shadow Fiend follows the cursor, casts three Shadowrazes, then releases a ring of souls as the camera moves overhead.">
</p>

Try **left → right → left**. Shadow Fiend tracks your pointer. Each click picks a side and casts Shadowraze a little farther out. After the third hit, the camera swings overhead for Requiem of Souls. Then he does Fiendish Swag.

You can queue all three clicks. He remembers the order.

## Set it up

Grab [Mistfall-Live.zip](./downloads/Mistfall-Live.zip?raw=true). If you downloaded the whole repository, the same ZIP is in the `downloads` folder.

| Where | What to open |
| --- | --- |
| **Wallpaper Engine** | Extract the ZIP into its own folder. In **Wallpaper Editor → Create Wallpaper**, select `index.html`. |
| **Lively Wallpaper** | Drop the original `Mistfall-Live.zip` into Lively. Keep it zipped. |
| **Browser** | Open the extracted `index.html` in a browser with WebGL 2. It works offline. |

The wallpaper is silent and uses your system cursor. The preview runs at 1.45× speed. If clicks do nothing, try an empty part of the desktop and check that your player forwards mouse input.

## Tuning

For a quieter desktop, try `index.html?fps=30&fire=0.8` in your browser. The player settings also let you adjust how far Shadow Fiend turns his head.

| Browser option | Default | Range |
| --- | ---: | ---: |
| `fps` | 60 | 30–120 |
| `fire` | 1 | 0–1.5 |
| `sensitivity` | 1 | 0–1.4 |

[Build and hosting notes](./docs/development.md) · [Asset credits](./package/CREDITS.txt) · [Three.js](./package/LICENSE-three.txt)

Unofficial Dota 2 fan project. Game assets belong to Valve and their respective owners.
