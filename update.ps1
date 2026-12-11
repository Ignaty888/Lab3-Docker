param([switch]$KeepOld)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if ($KeepOld) { docker tag test:latest test:old; if ($LASTEXITCODE) { throw 'Tag failed' } }
docker build --build-arg APP_MODE=updated -t test:next .
if ($LASTEXITCODE) { throw 'Build failed' }
if (docker ps -aq --filter 'name=^/test-container$') { docker rm -f test-container; if ($LASTEXITCODE) { throw 'Remove failed' } }
docker rmi test:latest
if ($LASTEXITCODE) { throw 'Remove image failed' }
docker tag test:next test:latest
docker rmi test:next
docker run -d --name test-container -p 3000:1234 -e PORT=1234 -e NAME=Student -e GROUP=IT test:latest
if ($LASTEXITCODE) { throw 'Run failed' }
