# Cria o .env com senhas aleatorias (so se nao existir), sobe a rede e importa credenciais e workflows.
# Pode rodar de novo: nao troca senhas. Os workflows entram DESLIGADOS; ligue na tela do n8n.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$env:Path = "$env:LOCALAPPDATA\Programs\DockerDesktop\resources\bin;$env:Path"
function New-Segredo { $b = New-Object byte[] 32; $r = [Security.Cryptography.RandomNumberGenerator]::Create(); $r.GetBytes($b); -join ($b | ForEach-Object { $_.ToString('x2') }) }
function Invoke-Compose { docker compose @args; if ($LASTEXITCODE -ne 0) { throw "docker compose $($args[0]) falhou" } }
$semBom = New-Object Text.UTF8Encoding $false
if (-not (Test-Path .env)) {
  $linhas = @("POSTGRES_PASSWORD=$(New-Segredo)", "REDE_DB_PASSWORD=$(New-Segredo)", "N8N_ENCRYPTION_KEY=$(New-Segredo)", "REDE_SECRET=$(New-Segredo)", 'N8N_PORTA=5678', 'TUNNEL_TOKEN=')
  [IO.File]::WriteAllText("$PWD\.env", ($linhas -join "`n") + "`n", $semBom)
  Write-Output 'Criei n8n\.env. Guarde uma copia do N8N_ENCRYPTION_KEY: sem ela o backup das credenciais nao abre.'
}
New-Item -ItemType Directory -Force backups, certificados | Out-Null
# So certificados publicos, e so os do antivirus que inspeciona HTTPS neste PC (sem ele o arquivo fica vazio)
$pem = Get-ChildItem Cert:\LocalMachine\Root | Where-Object { $_.Subject -match 'Avast|AVG' } | ForEach-Object {
  "-----BEGIN CERTIFICATE-----`n" + [Convert]::ToBase64String($_.RawData, 'InsertLineBreaks') + "`n-----END CERTIFICATE-----`n" }
[IO.File]::WriteAllText("$PWD\certificados\extra.pem", (-join $pem), $semBom)
Invoke-Compose up -d --wait postgres n8n backup
$v = @{}; Get-Content .env | Where-Object { $_ -match '=' } | ForEach-Object { $k, $x = $_ -split '=', 2; $v[$k] = $x }
$cred = ConvertTo-Json -Depth 5 @(
  @{ id = 'redePortalSegr01'; name = 'Portal (REDE_SECRET)'; type = 'httpHeaderAuth'; data = @{ name = 'Authorization'; value = "Bearer $($v.REDE_SECRET)" } },
  @{ id = 'redeBancoLocal01'; name = 'Banco da rede'; type = 'postgres'; data = @{ host = 'postgres'; port = 5432; database = 'rede'; user = 'rede'; password = $v.REDE_DB_PASSWORD; ssl = 'disable' } })
# O arquivo com segredos passa so pela memoria do container e e apagado em seguida
$tmp = [IO.Path]::GetTempFileName()
try {
  [IO.File]::WriteAllText($tmp, $cred, $semBom)
  Invoke-Compose cp $tmp n8n:/tmp/cred.json
  Invoke-Compose exec -T -u root n8n chown node /tmp/cred.json
  Invoke-Compose exec -T n8n n8n import:credentials --input=/tmp/cred.json
} finally { Remove-Item $tmp -Force; docker compose exec -T -u root n8n rm -f /tmp/cred.json }
Invoke-Compose exec -T -u root n8n rm -rf /tmp/workflows
Invoke-Compose cp workflows n8n:/tmp/workflows
Invoke-Compose exec -T n8n n8n import:workflow --separate --input=/tmp/workflows
Write-Output "Pronto: http://localhost:$($v.N8N_PORTA)"
