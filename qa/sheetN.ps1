# whole phone pictures side by side: pwsh qa/sheetN.ps1 <out> <cols> <files...>
param($out, [int]$cols, [Parameter(ValueFromRemainingArguments)]$files)
Add-Type -AssemblyName System.Drawing
$w = 260; $h = 563; $rows = [math]::Ceiling($files.Count / $cols)
$bmp = New-Object System.Drawing.Bitmap(($cols * $w), ($rows * $h)); $g = [System.Drawing.Graphics]::FromImage($bmp); $font = New-Object System.Drawing.Font('Segoe UI', 9)
for ($k = 0; $k -lt $files.Count; $k++) {
  $f = Get-Item $files[$k]; $img = [System.Drawing.Image]::FromFile($f.FullName); $x = ($k % $cols) * $w; $y = [math]::Floor($k / $cols) * $h
  $g.DrawImage($img, $x, $y, $w, $h); $img.Dispose()
  $g.FillRectangle([System.Drawing.Brushes]::Black, $x, $y, $w, 15); $g.DrawString($f.BaseName, $font, [System.Drawing.Brushes]::White, $x + 2, $y - 1); $g.DrawRectangle([System.Drawing.Pens]::White, $x, $y, $w - 1, $h - 1)
}
$bmp.Save((Join-Path (Get-Location) $out), [System.Drawing.Imaging.ImageFormat]::Jpeg); $g.Dispose(); $bmp.Dispose(); "$out"
