param([string]$Zip = (Join-Path $env:USERPROFILE 'Downloads\ReFrame_HQ_Sprites.zip'))
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (!(Test-Path -LiteralPath $Zip)) { throw "ZIP not found: $Zip" }
$temp = Join-Path ([System.IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
try {
 Expand-Archive -LiteralPath $Zip -DestinationPath $temp
 $source = Join-Path $temp 'assets\characters\hq'
 $target = Join-Path $PSScriptRoot 'assets\characters\hq'
 $names = @('android','soldier','turret','light','heavy','boss','blade','gun','shield','armor','accessory')
 foreach ($name in $names) { if (!(Test-Path -LiteralPath (Join-Path $source ($name+'.png')))) { throw "Missing sprite: $name" } }
 New-Item -ItemType Directory -Force -Path $target | Out-Null
 foreach ($name in $names) { Copy-Item -LiteralPath (Join-Path $source ($name+'.png')) -Destination $target -Force }
 foreach ($file in (Get-ChildItem -LiteralPath $source -Filter '*.png' -File)) { if ($file.BaseName -match '^(android|soldier|turret|light|heavy|boss|blade|gun|shield|armor|accessory|turret-gun|robot-armor)(-v[1-3])? Reload the game with Ctrl+F5."
} finally { if (Test-Path $temp) { Remove-Item -LiteralPath $temp -Recurse -Force } }
) { Copy-Item -LiteralPath $file.FullName -Destination $target -Force } }
 Write-Host "HQ sprites installed. Reload the game with Ctrl+F5."
} finally { if (Test-Path $temp) { Remove-Item -LiteralPath $temp -Recurse -Force } }
