Set-Location $PSScriptRoot
git pull --ff-only
if ($LASTEXITCODE) { throw 'Git pull failed' }
docker compose up -d --build
if ($LASTEXITCODE) { throw 'Deploy failed' }
