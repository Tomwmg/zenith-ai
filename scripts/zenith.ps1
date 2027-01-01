# UTF-8 BOM supports Chinese prompts in Windows PowerShell 5.1.
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$ProgressPreference = 'SilentlyContinue'
$root = Split-Path -Parent $PSScriptRoot
$argv = @($args)
$fromPipe = $MyInvocation.ExpectingInput

function Assert-ZizaiRegularPath([string] $path) {
    if ((Test-Path -LiteralPath $path) -and
        ((Get-Item -LiteralPath $path -Force).Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw '运行环境目录含链接，请在私人目录中使用独立副本。'
    }
}
function Get-ZizaiNode {
    $system = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue |
        Select-Object -First 1
    if ($system) {
        try {
            $v = & $system.Source -v 2>$null
            if ($LASTEXITCODE -eq 0 -and $v -match '^v(\d+)\.' -and [int]$Matches[1] -ge 22) {
                return $system.Source
            }
        } catch {
            # A broken installation should not prevent the project-local fallback.
        }
    }

    # https://nodejs.org/dist/v24.24.0/SHASUMS256.txt
    $version = 'v24.24.0'
    $machine = $env:PROCESSOR_ARCHITEW6432
    if (-not $machine) { $machine = $env:PROCESSOR_ARCHITECTURE }
    switch ($machine) {
        'AMD64' {
            $target = 'win-x64'
            $hash = '48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e'
        }
        'ARM64' {
            $target = 'win-arm64'
            $hash = 'd195496fd982b3eb399836039a4e94a110c887aa500d33ac3e4c0a4f347de096'
        }
        default { throw '此处理器暂不支持自动下载，请使用本机 Node.js 22+。' }
    }
    $base = Join-Path $root '.runtime'
    $cache = Join-Path $base "node-$version-$target"
    $exe = Join-Path $cache 'node.exe'
    foreach ($entry in @($base, $cache, $exe)) { Assert-ZizaiRegularPath $entry }
    if (-not (Test-Path -LiteralPath $exe -PathType Leaf)) {
        if ($env:ZENITH_OFFLINE -eq '1' -or $env:ZIZAI_OFFLINE -eq '1') { throw '已禁止下载。本机没有 Node.js 22+ 或已校验的缓存。' }
        [void][IO.Directory]::CreateDirectory($cache)
        $tmp = Join-Path $cache ([guid]::NewGuid().ToString('N') + '.tmp')
        try {
            [Console]::Error.WriteLine("自在极意 · 正从 nodejs.org 获取 Node.js $version，仅缓存到项目 .runtime/。")
            $url = "https://nodejs.org/dist/$version/$target/node.exe"
            try {
                Invoke-WebRequest -Uri $url -OutFile $tmp -UseBasicParsing -TimeoutSec 600 -MaximumRedirection 0
            } catch { throw '无法下载便携版。请检查网络和 nodejs.org 访问权限，或提供本机 Node.js 22+。' }
            if ((Get-FileHash -Algorithm SHA256 -LiteralPath $tmp).Hash -ne $hash) {
                throw '下载文件校验失败，已停止。请检查网络后重试。'
            }
            # The competing process may already have published a verified copy.
            try { [IO.File]::Move($tmp, $exe) }
            catch { if (-not (Test-Path -LiteralPath $exe -PathType Leaf)) { throw } }
        } finally {
            if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force }
        }
    }
    Assert-ZizaiRegularPath $exe
    if ((Get-FileHash -Algorithm SHA256 -LiteralPath $exe).Hash -ne $hash) {
        throw '便携版缓存未通过核对。请将 .runtime 移出项目后重试，保留 .local 存档。'
    }
    return $exe
}

$oldEncoding = [Console]::OutputEncoding
try {
    $OutputEncoding = New-Object System.Text.UTF8Encoding($false)
    [Console]::OutputEncoding = $OutputEncoding
    $runtime = Get-ZizaiNode
    if ($argv.Count -gt 0 -and $argv[0] -ceq 'panel') {
        $argv = @((Join-Path $root 'server.cjs')) + @($argv | Select-Object -Skip 1)
    } elseif ($argv.Count -gt 0 -and $argv[0] -ceq 'node') {
        $argv = @($argv | Select-Object -Skip 1)
    } else {
        $argv = @((Join-Path $root 'cli/game.cjs')) + $argv
    }
    if ($fromPipe) { $input | & $runtime @argv }
    else { & $runtime @argv }
    $code = $LASTEXITCODE
} catch {
    [Console]::Error.WriteLine("自在极意 · " + $_.Exception.Message)
    $code = 1
} finally {
    [Console]::OutputEncoding = $oldEncoding
}
exit $code
