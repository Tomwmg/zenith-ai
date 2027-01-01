# Keep legacy calls, including JSON on standard input.
$entry = Join-Path $PSScriptRoot 'zenith.ps1'
if ($MyInvocation.ExpectingInput) { $input | & $entry @args }
else { & $entry @args }
exit $LASTEXITCODE
