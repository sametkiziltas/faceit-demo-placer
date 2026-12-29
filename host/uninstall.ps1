$HostName = 'com.faceit_demo.yerlestirici'
foreach ($b in 'Google\Chrome', 'Microsoft\Edge', 'BraveSoftware\Brave-Browser', 'Chromium') {
    Remove-Item -Path "HKCU:\Software\$b\NativeMessagingHosts\$HostName" -Force -ErrorAction SilentlyContinue
}
Remove-Item -LiteralPath (Join-Path $env:LOCALAPPDATA 'FaceitDemo') -Recurse -Force -ErrorAction SilentlyContinue
if ((Get-UICulture).TwoLetterISOLanguageName -eq 'tr') {
    Write-Host 'Yardımcı kaldırıldı. Eklentiyi de chrome://extensions sayfasından kaldır. Demolara dokunulmadı.'
} else {
    Write-Host 'Helper removed. Remove the extension from chrome://extensions too. Your demos were not touched.'
}
