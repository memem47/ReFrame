# All required PNGs are now bundled in src/hq-embedded.js.
# Retained so users of the old command receive a clear message.
param([string]$Zip = "")
Write-Host "HQ sprites are bundled with the game. No ZIP installation is needed. Run git pull, then reload with Ctrl+F5."
