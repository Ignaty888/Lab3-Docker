# Лабораторная 3 — команды PowerShell в VS Code
Установите Docker Desktop, запустите его в режиме Linux containers. Откройте папку Lab3-Docker в VS Code. Терминал → New Terminal. Выполняйте блоки по порядку, не вставляя приглашение терминала. Node.js нужен только для локального запуска. Все команды выполняются из корня проекта.

## 1.3
```powershell
docker version
docker compose version
$env:APP_MODE = "basic"
npm install
node src/app.js
```
Откройте http://localhost:3000, затем Ctrl+C и выполните `Remove-Item Env:APP_MODE`. Если Node.js не установлен, пропустите локальный запуск.
```powershell
$img = docker build -q --no-cache --build-arg APP_MODE=basic .
docker build --build-arg APP_MODE=basic -t test:latest .
docker build --build-arg APP_MODE=basic -t test:v1 .
docker images
docker rmi test:v1 test:latest
if (docker image inspect $img 2>$null) { docker rmi $img }
docker build --build-arg APP_MODE=basic -t test:latest .
$c = docker run -d -p 3000:3000 test
docker ps
curl.exe http://localhost:3000
docker stop $c
docker rm $c
docker run -d --name test-container -p 3000:3000 test
docker stop test-container
docker rm test-container
docker run -d --name test-container -p 3001:3000 test
curl.exe http://localhost:3001
docker pull busybox
docker run -d --name pinger busybox ping -c 10 ya.ru
docker ps -a
docker wait pinger
docker logs pinger
docker rm pinger
docker rmi busybox
```
Ping может не пройти из-за сети или DNS; это не ошибка приложения.

## 1.4
```powershell
powershell -ExecutionPolicy Bypass -File ./update.ps1 -KeepOld
docker logs test-container
curl.exe http://localhost:3000
docker run -d --name test-old -p 3001:3000 test:old
curl.exe http://localhost:3001
docker ps
docker rm -f test-old test-container
powershell -ExecutionPolicy Bypass -File ./update.ps1
docker logs test-container
docker rm -f test-container
```
Для обновления без сохранения версии: `powershell -ExecutionPolicy Bypass -File ./update.ps1`. После проверки удалите test-container перед следующим разделом. Старый образ показывает Hello World, новый — время запуска и переменные.

## 1.5
```powershell
docker build -t lab3-logs .
New-Item -ItemType Directory -Force logs
Set-Content logs/host.txt 'Created on host'
$logs = (Resolve-Path logs).Path
docker run -d --name log1 -p 3001:3000 -e INSTANCE_ID=1 -v "${logs}:/app/logs" lab3-logs
docker run -d --name log2 -p 3002:3000 -e INSTANCE_ID=2 -v "${logs}:/app/logs" lab3-logs
1..3 | ForEach-Object { curl.exe -s http://localhost:3001; curl.exe -s http://localhost:3002 }
docker exec log1 ls -l /app/logs
docker exec log2 ls -l /app/logs
docker exec log1 cat /app/logs/access-log-1.log
docker rm -f log1 log2
docker volume create lab3-log1
docker volume create lab3-log2
docker run -d --name log1 -p 3001:3000 -e INSTANCE_ID=1 -v lab3-log1:/app/logs lab3-logs
docker run -d --name log2 -p 3002:3000 -e INSTANCE_ID=2 -v lab3-log2:/app/logs lab3-logs
1..3 | ForEach-Object { curl.exe -s http://localhost:3001; curl.exe -s http://localhost:3002 }
docker run --rm -it -v lab3-log1:/logs:ro busybox sh
```
Внутри busybox: `ls /logs`, `cat /logs/access-log-1.log`, `exit`. Повторите для lab3-log2.
```powershell
docker run -d --name log-reader -p 3003:3000 -v lab3-log1:/vol1:ro -v lab3-log2:/vol2:ro lab3-logs node src/reader.js
curl.exe http://localhost:3003/logs
docker rm -f log1 log2 log-reader
```
Тома сохраняются после удаления контейнеров.

## 1.6
```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
docker compose config
docker compose up -d --build
docker compose ps
Start-Sleep -Seconds 5
curl.exe http://localhost:3000/db
curl.exe http://localhost:3000/db
docker compose exec db psql -U labuser -d labdb -c 'SELECT * FROM visits;'
```
pgAdmin: http://localhost:5050, admin@example.com / labpass123. Register Server: имя Lab3, Host db, Port 5432, Maintenance database labdb, Username labuser, Password labpass123. Query Tool: SELECT * FROM visits;
Mongo Express: http://localhost:8081, admin / labpass123. Создайте базу labdb и коллекцию test.
Portainer: https://localhost:9443, создайте локального администратора, выберите local environment. Containers → Add container: имя pg-inspector, image busybox, command `sleep 3600`, Volumes → map additional volume: lab3-pgdata в /data, read-only. Deploy. Откройте Console, shell /bin/sh, выполните `ls -la /data` и `cat /data/PG_VERSION`. Удалите pg-inspector через Portainer после проверки.
```powershell
docker compose down
```
Не используйте down -v, если нужно сохранить данные. Пароли в проекте только учебные; не используйте их на публичном сервере.

## 1.7
Создайте пустой репозиторий GitHub и замените YOUR_URL на его URL. Из корня проекта:
```powershell
git init
# Если Git еще не настроен, укажите свои имя и email:
# git config user.name "Your Name"
# git config user.email "you@example.com"
git add .
git commit -m 'Lab 3 Docker'
git branch -M main
git remote add origin YOUR_URL
git push -u origin main
powershell -ExecutionPolicy Bypass -File ./deploy-git.ps1
docker compose down
```
Для Docker Hub создайте аккаунт и репозиторий lab3. Замените YOUR_LOGIN своим логином.
```powershell
docker login
docker build --build-arg APP_MODE=basic -t YOUR_LOGIN/lab3:v1 .
docker push YOUR_LOGIN/lab3:v1
powershell -ExecutionPolicy Bypass -File ./deploy-hub.ps1 -Image YOUR_LOGIN/lab3:v1
curl.exe http://localhost:3000
```
Для обновления:
```powershell
docker build --build-arg APP_MODE=updated -t YOUR_LOGIN/lab3:v2 .
docker push YOUR_LOGIN/lab3:v2
powershell -ExecutionPolicy Bypass -File ./deploy-hub.ps1 -Image YOUR_LOGIN/lab3:v2
curl.exe http://localhost:3000
$env:DOCKERHUB_IMAGE = "YOUR_LOGIN/lab3:v2"
docker compose -p lab3hub -f compose.hub.yaml down
```


Скриншоты для отчета: docker images, docker ps -a, Hello World, логи pinger, две версии приложения, файлы logs, /logs, compose ps, SQL-запрос, Mongo Express, Portainer и вывод git push/docker push. Реальные скриншоты получаются на вашем компьютере.

Если порт занят, остановите ранее запущенный контейнер. Если имя контейнера уже занято, проверьте docker ps -a и удалите только соответствующий учебный контейнер. Запросы curl выполняйте после запуска сервера; при необходимости повторите через несколько секунд. Docker Desktop должен работать в режиме Linux containers.
