# Chrome native messaging host: reads one message, does the work, writes one reply.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Threading.Thread]::CurrentThread.CurrentCulture = [Globalization.CultureInfo]::InvariantCulture
. (Join-Path $PSScriptRoot 'common.ps1')

function Read-Exact($stream, [int]$count) {
    $buf = New-Object byte[] $count
    $got = 0
    while ($got -lt $count) {
        $n = $stream.Read($buf, $got, $count - $got)
        if ($n -le 0) { throw 'Truncated message.' }
        $got += $n
    }
    return ,$buf
}

function Send-Reply($obj) {
    $bytes = [Text.Encoding]::UTF8.GetBytes(($obj | ConvertTo-Json -Compress))
    $out = [Console]::OpenStandardOutput()
    $out.Write([BitConverter]::GetBytes([int]$bytes.Length), 0, 4)
    $out.Write($bytes, 0, $bytes.Length)
    $out.Flush()
}

function Read-Magic([string]$path) {
    $fs = [IO.File]::OpenRead($path)
    try {
        $b = New-Object byte[] 8
        $n = $fs.Read($b, 0, 8)
        if ($n -lt 8) { throw 'corrupt' }
        return ,$b
    } finally { $fs.Dispose() }
}

function Expand-Zstd([string]$from, [string]$to) {
    $psi = New-Object Diagnostics.ProcessStartInfo
    $psi.FileName = Join-Path $PSScriptRoot 'zstd.exe'
    $psi.Arguments = '-d -c -q --long=31'
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.RedirectStandardInput = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $src = [IO.File]::OpenRead($from)
    $dst = [IO.File]::Create($to)
    try {
        # Stops Windows PowerShell from prepending a BOM on UTF-8 consoles.
        try { [Console]::InputEncoding = New-Object Text.UTF8Encoding($false) } catch { }
        $p = [Diagnostics.Process]::Start($psi)
        $err = $p.StandardError.ReadToEndAsync()
        $copy = $p.StandardOutput.BaseStream.CopyToAsync($dst)
        # If zstd exits early the pipe breaks; the exit code below tells why.
        try { $src.CopyTo($p.StandardInput.BaseStream); $p.StandardInput.Close() } catch { }
        $copy.Wait()
        $p.WaitForExit()
        if ($p.ExitCode -ne 0) { throw 'corrupt' }
    } finally { $src.Dispose(); $dst.Dispose() }
}

function Expand-Gzip([string]$from, [string]$to) {
    $src = [IO.File]::OpenRead($from)
    $dst = [IO.File]::Create($to)
    try {
        $gz = New-Object IO.Compression.GZipStream($src, [IO.Compression.CompressionMode]::Decompress)
        try { $gz.CopyTo($dst) } catch [IO.InvalidDataException] { throw 'corrupt' }
    } finally { $src.Dispose(); $dst.Dispose() }
}

function Get-DemoName([string]$file) {
    if ($file -match '^\d+-([0-9a-fA-F]{8})-[0-9a-fA-F-]{27}-(\d+)-\d+') {
        $name = 'faceit_' + $Matches[1]
        if ([int]$Matches[2] -gt 1) { $name += '_m' + $Matches[2] }   # later maps of a BO3/BO5
        return $name
    }
    $clean = ($file -replace '\.dem(\.zst|\.gz)?$', '') -replace '[^A-Za-z0-9_-]+', '_'
    return 'faceit_' + $clean
}

function Install-Demo($msg) {
    $path = [string]$msg.path
    $file = [IO.Path]::GetFileName($path)
    if ($file -notmatch '\.dem(\.zst|\.gz)?$') { throw 'not_demo' }
    if (-not [IO.File]::Exists($path)) { throw 'file_missing' }
    $dir = Get-Cs2Dir $PSScriptRoot
    if (-not $dir) { throw 'cs2_missing' }

    $name = Get-DemoName $file
    $target = Join-Path $dir "$name.dem"
    $tmp = Join-Path $dir "$name.$PID.tmp"
    try {
        # Go by content, not extension: the .zst suffix can get lost on the way.
        $m = Read-Magic $path
        if ($m[0] -eq 0x28 -and $m[1] -eq 0xB5 -and $m[2] -eq 0x2F -and $m[3] -eq 0xFD) { Expand-Zstd $path $tmp }
        elseif ($m[0] -eq 0x1F -and $m[1] -eq 0x8B) { Expand-Gzip $path $tmp }
        else { [IO.File]::Copy($path, $tmp, $true) }

        $magic = [Text.Encoding]::ASCII.GetString((Read-Magic $tmp), 0, 7)
        if ($magic -ne 'PBDEMS2') { throw 'not_cs2' }
        if ([IO.File]::Exists($target)) { [IO.File]::Delete($target) }
        [IO.File]::Move($tmp, $target)
    } finally {
        if ([IO.File]::Exists($tmp)) { [IO.File]::Delete($tmp) }
    }
    $reply = @{ ok = $true; name = $name; path = $target }
    if ($msg.deleteOriginal -eq $true) {
        try { [IO.File]::Delete($path) } catch { $reply.warning = 'delete_failed' }
    }
    return $reply
}

try {
    $in = [Console]::OpenStandardInput()
    $len = [BitConverter]::ToInt32((Read-Exact $in 4), 0)
    if ($len -le 0 -or $len -gt 1048576) { throw 'Invalid message.' }
    $msg = [Text.Encoding]::UTF8.GetString((Read-Exact $in $len)) | ConvertFrom-Json
    if ($msg.action -eq 'ping') {
        $dir = Get-Cs2Dir $PSScriptRoot
        if (-not $dir) { throw 'cs2_missing' }
        Send-Reply @{ ok = $true; dir = $dir }
    }
    elseif ($msg.action -eq 'place') { Send-Reply (Install-Demo $msg) }
    else { throw 'Unknown action.' }
} catch {
    $e = $_.Exception
    while ($e.InnerException) { $e = $e.InnerException }
    $known = 'cs2_missing', 'not_demo', 'file_missing', 'not_cs2', 'corrupt'
    if ($known -contains $e.Message) { Send-Reply @{ ok = $false; code = $e.Message } }
    else { Send-Reply @{ ok = $false; code = 'unexpected'; detail = $e.Message } }
}
