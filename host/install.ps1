$ExtId = 'dljpphinpadfjiopcfajedpfdlmmfoej'
$ErrorActionPreference = 'Stop'
$HostName = 'com.faceit_demo.yerlestirici'
. (Join-Path $PSScriptRoot 'common.ps1')
$tr = (Get-UICulture).TwoLetterISOLanguageName -eq 'tr'
function L($en, $turkish) { if ($tr) { $turkish } else { $en } }
$utf8 = New-Object Text.UTF8Encoding($false)

$cs2 = Find-Cs2Dir
while (-not $cs2) {
    Write-Host (L 'CS2 was not found automatically.' 'CS2 otomatik bulunamadı.') -ForegroundColor Yellow
    Write-Host (L 'Paste the path of the folder that Steam > CS2 > Manage > Browse local files opens:' 'Steam > CS2 > Yönet > Yerel dosyalara göz at ile açılan klasörün yolunu yapıştır:')
    $p = (Read-Host).Trim().Trim('"')
    if (-not $p) { continue }
    foreach ($c in @([IO.Path]::Combine($p, 'game', 'csgo'), $p)) {
        if ([IO.File]::Exists([IO.Path]::Combine($c, 'gameinfo.gi'))) { $cs2 = $c; break }
    }
}

$dest = Join-Path $env:LOCALAPPDATA 'FaceitDemo'
# 1.0/1.1 used the folder name 'eklenti'; keep it so Chrome's loaded copy still works.
$ext = Join-Path $dest 'eklenti'
if (-not (Test-Path -LiteralPath $ext)) { $ext = Join-Path $dest 'extension' }
New-Item -ItemType Directory -Force -Path $ext | Out-Null
foreach ($f in 'host.bat', 'host.ps1', 'common.ps1', 'zstd.exe', 'zstd-LICENSE.txt') {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot $f) -Destination $dest -Force
}
Copy-Item -Path (Join-Path (Split-Path $PSScriptRoot) 'extension\*') -Destination $ext -Recurse -Force
Get-ChildItem -LiteralPath $dest -Recurse -File | Unblock-File

[IO.File]::WriteAllText((Join-Path $dest 'config.json'), (@{ cs2Dir = $cs2 } | ConvertTo-Json), $utf8)
$manifest = Join-Path $dest "$HostName.json"
[IO.File]::WriteAllText($manifest, (@{
    name = $HostName
    description = 'Places FACEIT demos in the CS2 folder'
    path = 'host.bat'
    type = 'stdio'
    allowed_origins = @("chrome-extension://$ExtId/")
} | ConvertTo-Json), $utf8)

foreach ($b in 'Google\Chrome', 'Microsoft\Edge', 'BraveSoftware\Brave-Browser', 'Chromium') {
    $key = "HKCU:\Software\$b\NativeMessagingHosts\$HostName"
    New-Item -Path $key -Force | Out-Null
    Set-Item -Path $key -Value $manifest
}

try { Set-Clipboard -Value $ext } catch { }
Write-Host ''
Write-Host (L 'Helper installed.' 'Yardımcı kuruldu.') -ForegroundColor Green
Write-Host ((L 'Demos will go to: ' 'Demoların gideceği yer: ') + $cs2)
Write-Host ''
Write-Host (L 'Last step, add the extension to your browser:' 'Son adım, eklentiyi tarayıcıya ekle:')
Write-Host (L '  1. Open chrome://extensions' '  1. chrome://extensions adresini aç')
Write-Host (L '  2. Turn on "Developer mode" (top right)' '  2. Sağ üstten "Geliştirici modu"nu aç')
Write-Host (L '  3. Click "Load unpacked" and choose this folder (path copied to the clipboard):' '  3. "Paketlenmemiş öğe yükle"ye bas, şu klasörü seç (yol panoya kopyalandı):')
Write-Host "     $ext" -ForegroundColor Cyan
