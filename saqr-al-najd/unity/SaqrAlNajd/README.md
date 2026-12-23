# صقر النجد | Saqr Al-Najd

A bilingual (Arabic / English) 2D flying game. Sahm the falcon crosses the Najd desert to find his falconer.

## Open it
1. In Unity Hub: Add > Add project from disk, then pick this folder (`SaqrAlNajd`).
2. Use Unity 2022.3 LTS or newer. A newer editor will offer to upgrade the project: accept.
3. Open `Assets/Scenes/Main.unity` and press Play.

If taps and keys do nothing: Project Settings > Player > Active Input Handling > Both, then restart Unity.

## Build for the web
Install Web Build Support for your editor in Unity Hub, then use the menu **Saqr > Build for web**. The page appears in `Builds/Web`.

## Controls
Tap, click, Space or Up: flap. Dive button, Down or S: dive. P or Esc: pause.

## How it is organised
| Folder | What it holds |
|---|---|
| `Scripts/Core` | Rules, text, plurals and Arabic letter joining, with no Unity code |
| `Scripts/Game` | Drawing, sound, menus and input |
| `Resources/strings.csv` | All text: key, Arabic, English |
| `Resources/Sprites` | The art, as PNG files you can replace |

Fonts: Lalezar and Tajawal, SIL Open Font License.
