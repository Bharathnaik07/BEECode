# Generate PROJECT_REPORT.pdf from PROJECT_REPORT.md
# Usage: run this script from the repo root in PowerShell (as user)
# If pandoc is installed it will be used to create the PDF.

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $repoRoot

$src = "PROJECT_REPORT.md"
$human = "PROJECT_REPORT_HUMAN.md"
$pdf = "PROJECT_REPORT.pdf"

Write-Host "Preparing human-editable copy: $human"
Copy-Item -Path $src -Destination $human -Force

# Give user a chance to edit the human version before conversion
Write-Host "Opening $human in Notepad for human editing. Save and close Notepad when done."
Start-Process notepad -ArgumentList $human -Wait

# Check for pandoc
$pandoc = Get-Command pandoc -ErrorAction SilentlyContinue
if ($pandoc) {
    Write-Host "pandoc found. Converting to PDF..."
    try {
        pandoc $human -o $pdf --pdf-engine=xelatex --variable mainfont="DejaVu Serif" --toc
        Write-Host "PDF generated: $pdf"
    } catch {
        Write-Host "pandoc failed: $_"
        Write-Host "If pandoc isn't installed with a LaTeX engine, see README for instructions."
    }
} else {
    Write-Host "pandoc not found. To generate PDF automatically, install pandoc + LaTeX (e.g. TinyTeX)."
    Write-Host "Manual instructions are in scripts/REPORT_PDF_README.md"
}

Write-Host "Done."
