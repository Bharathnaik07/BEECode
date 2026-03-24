PDF Generation README

This short README explains how to generate a high-quality PDF from `PROJECT_REPORT.md` using `pandoc`.

Recommended approach (Windows / PowerShell):

1) Install Pandoc
- Visit https://pandoc.org/installing.html or install via winget (Windows 10+):

```powershell
winget install --id=Pandoc.Pandoc -e
```

2) Install a LaTeX engine (required for PDF output)
- Recommended lightweight option: TinyTeX (via R) or full TeX Live.

TinyTeX (requires R):
```r
install.packages('tinytex')
tinytex::install_tinytex()
```

Or install TeX Live or MikTeX for Windows.

3) Run the included script from the repo root (PowerShell):

```powershell
pwsh scripts\generate_report_pdf.ps1
```

What the script does:
- Copies `PROJECT_REPORT.md` to `PROJECT_REPORT_HUMAN.md` (so you can edit it to a human tone)
- Opens `PROJECT_REPORT_HUMAN.md` in Notepad for manual edits
- If `pandoc` is available, converts the human-edited markdown to `PROJECT_REPORT.pdf`

If you prefer not to install anything, you can manually export the markdown to PDF using a markdown editor (VS Code: "Print to PDF" or GitHub web view -> print).

If you want me to attempt conversion now, reply "Run conversion" and I will run the script in the workspace terminal (it may attempt to use `pandoc` if installed).