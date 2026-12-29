# Demo Placer for FACEIT

[Türkçe](README.tr.md) · [Website](https://sametkiziltas.github.io/faceit-demo-placer/)

A Chrome extension for Windows. Download a CS2 demo from FACEIT and it:

1. unpacks the file (`.dem.zst`, `.dem.gz` or plain `.dem`),
2. puts it in your CS2 folder (`game\csgo`) under a short name,
3. copies the `playdemo` command.

Then open the CS2 console, press Ctrl+V and Enter.

<img src="docs/popup-en.png" width="340" alt="Extension popup with a list of placed demos and a Copy button for each">

## Install

You only do this once.

1. [Download faceit-demo-placer.zip](https://github.com/sametkiziltas/faceit-demo-placer/releases/latest/download/faceit-demo-placer.zip).
2. Right-click the zip, choose **Extract All**, then open the extracted folder.
3. Double-click `install.bat`. If Windows shows "Windows protected your PC", that is because the file isn't signed. If you trust it, choose **More info → Run anyway**. Wait for the green "Helper installed." message.
4. In Chrome, open `chrome://extensions`.
5. Turn on **Developer mode** in the top right corner.
6. Click **Load unpacked**, press Ctrl+V in the folder box and click **Select Folder**. The installer has already copied the path. If it's gone, use `%LOCALAPPDATA%\FaceitDemo\extension`.
7. Click the extension's icon. "Demos go to: …" with your CS2 folder means it's ready.

## Watch a demo

1. In CS2, turn on **Settings → Game → Enable Developer Console**.
2. On the FACEIT match page, click **Watch Demo** and wait for the "Demo ready" notification.
3. Open the CS2 console, press Ctrl+V and Enter.

Edge and Brave are set up by the same installer, but haven't been tested.

## Good to know

- The downloaded file is deleted once the demo is in place. You can turn this off in the popup.
- The copied command replaces whatever was on your clipboard.
- `1-640d15fa-…-1-1.dem.zst` becomes `faceit_640d15fa.dem`. Later maps of a series get `_m2`, `_m3`.
- The extension and helper send no data anywhere.

## Why is there an installer?

Extensions can't write outside the Downloads folder. A small PowerShell helper (`host/host.ps1`) does the unpacking and moving. It is installed in `%LOCALAPPDATA%\FaceitDemo`, needs no admin rights and runs only when the extension calls it.

## Update and uninstall

To update, run the new `install.bat`, then press the reload icon on the extension's card.
To uninstall, run `uninstall.bat` and remove the extension. Your demos stay.

## Support

If it saves you some time, you can [buy me a coffee](https://buymeacoffee.com/sametkiziltas).

## License

[MIT](LICENSE). Includes the official `zstd.exe` 1.5.7 from [facebook/zstd](https://github.com/facebook/zstd/releases/tag/v1.5.7) under its [BSD license](host/zstd-LICENSE.txt).

This is an unofficial project, not affiliated with FACEIT or Valve.
