# HQ sprite pack

The PNG renderer supports the generated 128×160 modular artwork. The original SVG renderer remains a fallback if a PNG is unavailable. Binary assets must be installed separately from ReFrame_HQ_Sprites.zip; they are not included in this commit.

After downloading the ZIP, run from repository root in PowerShell:

    powershell -ExecutionPolicy Bypass -File .\install-hq-sprites.ps1

If downloaded elsewhere, pass -Zip "C:\path\ReFrame_HQ_Sprites.zip". Alternatively extract only assets/characters/hq/ into the repository. Reload with Ctrl+F5. No game logic changes.
