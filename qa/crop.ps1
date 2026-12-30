# the middle of two pictures side by side, at full size: pwsh qa/crop.ps1 <out> <files...> (rows of two)
param($out, [Parameter(ValueFromRemainingArguments)]$files)
Add-Type -AssemblyName System.Drawing
$w = 760; $h = 620; $rows = [math]::Ceiling($files.Count / 2); $b = New-Object System.Drawing.Bitmap((2 * $w), ($rows * $h)); $g = [System.Drawing.Graphics]::FromImage($b); $font = New-Object System.Drawing.Font('Segoe UI', 15)
for ($i = 0; $i -lt $files.Count; $i++) { $f = Get-Item $files[$i]; $m = [System.Drawing.Image]::FromFile($f.FullName); $x = ($i % 2) * $w; $y = [math]::Floor($i / 2) * $h
  $src = New-Object System.Drawing.Rectangle([int](($m.Width - $w) / 2), [int](($m.Height - $h) / 2), $w, $h); $g.DrawImage($m, (New-Object System.Drawing.Rectangle($x, $y, $w, $h)), $src, [System.Drawing.GraphicsUnit]::Pixel); $m.Dispose(); $g.DrawString($f.BaseName, $font, [System.Drawing.Brushes]::Yellow, $x + 4, $y + 4); $g.DrawRectangle([System.Drawing.Pens]::White, $x, $y, $w - 1, $h - 1) }
$b.Save((Join-Path (Get-Location) $out), [System.Drawing.Imaging.ImageFormat]::Jpeg); $g.Dispose(); $b.Dispose(); $out
