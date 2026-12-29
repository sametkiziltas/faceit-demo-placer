# Finds CS2's game\csgo folder. Returns $null if it is not there.
function Find-Cs2Dir {
    $roots = @()
    foreach ($q in @(@('HKCU:\Software\Valve\Steam', 'SteamPath'),
                     @('HKLM:\SOFTWARE\WOW6432Node\Valve\Steam', 'InstallPath'),
                     @('HKLM:\SOFTWARE\Valve\Steam', 'InstallPath'))) {
        $v = (Get-ItemProperty -Path $q[0] -ErrorAction SilentlyContinue).($q[1])
        if ($v) { $roots += $v }
    }
    foreach ($root in $roots) {
        $libs = @($root)
        $vdf = [IO.Path]::Combine($root, 'steamapps', 'libraryfolders.vdf')
        if ([IO.File]::Exists($vdf)) {
            $text = [IO.File]::ReadAllText($vdf)
            foreach ($m in [regex]::Matches($text, '"path"\s+"([^"]+)"')) {
                $libs += $m.Groups[1].Value.Replace('\\', '\')
            }
        }
        foreach ($lib in $libs) {
            $dir = [IO.Path]::Combine($lib, 'steamapps', 'common', 'Counter-Strike Global Offensive', 'game', 'csgo')
            if ([IO.Directory]::Exists($dir)) { return [IO.Path]::GetFullPath($dir) }
        }
    }
    return $null
}

# The folder saved at install time, or else a fresh search.
function Get-Cs2Dir([string]$Base) {
    $cfg = Join-Path $Base 'config.json'
    if ([IO.File]::Exists($cfg)) {
        $dir = ([IO.File]::ReadAllText($cfg) | ConvertFrom-Json).cs2Dir
        if ($dir -and [IO.Directory]::Exists($dir)) { return $dir }
    }
    return Find-Cs2Dir
}
