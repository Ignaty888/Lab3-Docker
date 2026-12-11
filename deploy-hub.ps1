param([Parameter(Mandatory=$true)][string]$Image)
Set-Location $PSScriptRoot
$env:DOCKERHUB_IMAGE=$Image
docker compose -p lab3hub -f compose.hub.yaml pull
if ($LASTEXITCODE) { throw 'Pull failed' }
docker compose -p lab3hub -f compose.hub.yaml up -d
if ($LASTEXITCODE) { throw 'Deploy failed' }
