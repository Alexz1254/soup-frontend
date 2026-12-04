# The New trysoup.dev — frontend submission

A static site that presents Soup and its projects. All content is loaded from
`./site.json` when the page opens; the code holds only interface words.

## Build `dist` in one command

From the repository root, in PowerShell:

```powershell
Remove-Item -Recurse -Force dist -ErrorAction SilentlyContinue; New-Item -ItemType Directory dist | Out-Null; Copy-Item index.html,app.js,styles.css,site.json dist; Copy-Item -Recurse images dist; Compress-Archive -Path dist\* -DestinationPath dist.zip -Forcecd dist
