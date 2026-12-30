# pictures of one size in a grid with their names: pwsh qa/grid.ps1 <out> <cols> <w> <h> <files...>
param($out, [int]$cols, [int]$w, [int]$h, [Parameter(ValueFromRemainingArguments)]$files)
Add-Type -AssemblyName System.Drawing
$rows = [math]::Ceiling($files.Count / $cols); $b = New-Object System.Drawing.Bitmap(($cols * $w), ($rows * $h)); $g = [System.Drawing.Graphics]::FromImage($b); $font = New-Object System.Drawing.Font('Segoe UI', 13)
for ($i = 0; $i -lt $files.Count; $i++) { $f = Get-Item $files[$i]; $m = [System.Drawing.Image]::FromFile($f.FullName); $x = ($i % $cols) * $w; $y = [math]::Floor($i / $cols) * $h; $g.DrawImage($m, $x, $y, $w, $h); $m.Dispose(); $g.DrawString($f.BaseName, $font, [System.Drawing.Brushes]::White, $x + 4, $y + 4); $g.DrawRectangle([System.Drawing.Pens]::White, $x, $y, $w - 1, $h - 1) }
$b.Save((Join-Path (Get-Location) $out), [System.Drawing.Imaging.ImageFormat]::Jpeg); $g.Dispose(); $b.Dispose(); $out
