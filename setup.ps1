Param(
	[switch]$Start
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Assert-Command {
	param([string]$Name, [string]$Help)
	if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
		Write-Host "Missing: $Name. $Help" -ForegroundColor Red
		throw "Command not found: $Name"
	}
}

function Ensure-Dir {
	param([string]$Path)
	if (-not (Test-Path $Path)) {
		New-Item -ItemType Directory -Path $Path | Out-Null
	}
}

Write-Host "== BEECode setup ==" -ForegroundColor Cyan

Write-Host "`nChecking prerequisites..."
Assert-Command "python" "Install Python 3.10+ from https://www.python.org/downloads/"
Assert-Command "node" "Install Node.js 18+ (includes npm) from https://nodejs.org/"
Assert-Command "npm" "Install Node.js (npm) from https://nodejs.org/"

$useDocker = $true
if (Get-Command "docker" -ErrorAction SilentlyContinue) {
	Write-Host "Docker found (recommended for sandboxed Java execution)."
} else {
	Write-Host "Docker NOT found. Will use local javac/java if available (dev only)." -ForegroundColor Yellow
	$useDocker = $false
}

Write-Host "`nSetting up backend..."
Push-Location backend
try {
	if (-not (Test-Path ".venv")) {
		Write-Host "Creating Python virtual environment (.venv)..."
		python -m venv .venv
	}
	$venvActivate = Join-Path ".venv" "Scripts\Activate.ps1"
	if (-not (Test-Path $venvActivate)) {
		throw "Virtual environment activation script not found at $venvActivate"
	}
	Write-Host "Activating venv and installing requirements..."
	& powershell -NoProfile -ExecutionPolicy Bypass -Command "& {`$ErrorActionPreference='Stop'; . `"$venvActivate`"; pip install -r requirements.txt }"

	# Create .env if missing
	$envPath = ".env"
	if (-not (Test-Path $envPath)) {
		Write-Host "Creating backend .env with defaults..."
		$dockerFlag = if ($useDocker) { "true" } else { "false" }
		@"
APP_NAME=BEECode
ENV=dev
DATABASE_URL=sqlite:///./bee_dev.db
JWT_SECRET=dev_secret
JWT_ALGORITHM=HS256
JWT_EXPIRES_MINUTES=120
LLM_PROVIDER=openai
LLM_MODEL=gpt-4o-mini
# Set if you want AI explanations:
# OPENAI_API_KEY=your_key_here
JAVA_SANDBOX_USE_DOCKER=$dockerFlag
JAVA_DOCKER_IMAGE=eclipse-temurin:17-jdk
JAVA_COMPILE_TIMEOUT_SEC=10
JAVA_RUN_TIMEOUT_SEC=10
MAX_CODE_SIZE_BYTES=200000
"@ | Out-File -FilePath $envPath -Encoding utf8 -Force
	}
} finally {
	Pop-Location
}

Write-Host "`nSetting up frontend..."
Push-Location frontend
try {
	Write-Host "Installing npm dependencies..."
	npm install
	# Create .env if missing
	if (-not (Test-Path ".env")) {
		Write-Host "Creating frontend .env with defaults..."
		"VITE_API_BASE=http://localhost:8000/api" | Out-File -FilePath ".env" -Encoding utf8 -Force
	}
} finally {
	Pop-Location
}

if ($Start) {
	Write-Host "`nStarting backend and frontend..." -ForegroundColor Cyan

	# Start backend job
	$backendJob = Start-Job -ScriptBlock {
		Set-Location $using:PSScriptRoot/backend
		. .\.venv\Scripts\Activate.ps1
		uvicorn app.main:app --reload --port 8000
	}
	Start-Sleep -Milliseconds 500

	# Start frontend job
	$frontendJob = Start-Job -ScriptBlock {
		Set-Location $using:PSScriptRoot/frontend
		npm run dev
	}

	Write-Host "Backend running at http://localhost:8000 (docs: /docs)"
	Write-Host "Frontend running at http://localhost:5173"
	Write-Host "`nTo stop, run: Stop-Job $($backendJob.Id); Stop-Job $($frontendJob.Id)"
} else {
	Write-Host "`nSetup complete."
	Write-Host "- Start backend:"
	Write-Host "    cd backend"
	Write-Host "    . .venv\\Scripts\\Activate.ps1"
	Write-Host "    uvicorn app.main:app --reload --port 8000"
	Write-Host "- Start frontend:"
	Write-Host "    cd frontend"
	Write-Host "    npm run dev"
	Write-Host "`nOr run both with: .\\setup.ps1 -Start"
}


