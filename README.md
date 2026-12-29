# Demo Placer for FACEIT

[Türkçe](README.tr.md) · [Website](https://sametkiziltas.github.io/faceit-demo-placer/)

A Chrome extension for watching FACEIT demos in CS2. Download a demo and it:

1. unpacks the file (`.dem.zst`, `.dem.gz` or plain `.dem`),
2. saves it to `Downloads\FACEIT` under a short name,
3. copies the `playdemo` command,
4. opens CS2 when you click **Watch now**.

Then press Ctrl+V and Enter in the CS2 console. There is no separate program to install.

<img src="docs/popup-en.png" width="340" alt="Extension popup listing demos, each with Copy and Watch buttons">

## Install

You only do this once.

1. [Download faceit-demo-placer.zip](https://github.com/sametkiziltas/faceit-demo-placer/raw/main/docs/faceit-demo-placer.zip).
2. Right-click the zip and choose **Extract All**. Keep the extracted folder somewhere permanent, such as Documents: Chrome runs the extension from it.
3. In Chrome, open `chrome://extensions`.
4. Turn on **Developer mode** in the top right corner.
5. Click **Load unpacked** and choose the `extension` folder inside the folder you extracted.
6. Click the puzzle icon next to the address bar and pin the extension.

## Watch a demo

1. Once only: in CS2, turn on **Settings → Game → Enable Developer Console**.
2. On the FACEIT match page, click **Watch Demo**. The first time, the extension may ask for permission to read demos: click its icon, then **Allow**.
3. When "Demo ready" appears, click **Watch now**. CS2 opens.
4. In the main menu, open the console, press Ctrl+V and Enter.

To skip the click in step 3, turn on **Open CS2 as soon as a demo is ready** in the popup. Leave it off if you download demos while playing.

Already have a demo? Click the extension icon. Demos Chrome downloaded earlier are listed there, and **Add a demo file** opens any `.dem`, `.dem.zst` or `.dem.gz` on your computer.

## Good to know

- Unpacked demos are often over 300 MB. Delete old ones from `Downloads\FACEIT` when you're done.
- The copied command replaces whatever was on your clipboard.
- The extension sends no data anywhere. [Privacy](https://sametkiziltas.github.io/faceit-demo-placer/privacy/)

## Moving from version 1

Version 1 used `install.bat`, which Smart App Control in Windows blocks. Version 2 doesn't need it. If you had it running, run its `uninstall.bat` and remove the old extension before you load the new one.

## Support

If it saves you some time, you can [buy me a coffee](https://buymeacoffee.com/sametkiziltas).

## License

[MIT](LICENSE). Uses [fzstd](https://github.com/101arrowz/fzstd) under its [MIT license](extension/vendor/fzstd-LICENSE.txt).

This is an unofficial project, not affiliated with FACEIT or Valve.
