# contact sheets of the top half of phone pictures, 10 x 5 with names: pwsh qa/sheets.ps1 <dir> <out-prefix>
param($dir, $out)
Add-Type -AssemblyName System.Drawing
$files = @(Get-ChildItem "$dir/*.jpg" | Sort-Object LastWriteTime, Name)
$cols = 10; $rows = 5; $w = 195; $h = 205
$font = New-Object System.Drawing.Font('Segoe UI', 8)
for ($s = 0; $s * $cols * $rows -lt $files.Count; $s++) {
  $path = "{0}{1:d2}.jpg" -f $out, $s
  $bmp = New-Object System.Drawing.Bitmap(($cols * $w), ($rows * $h))
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  for ($k = 0; $k -lt $cols * $rows -and $s * $cols * $rows + $k -lt $files.Count; $k++) {
    $f = $files[$s * $cols * $rows + $k]
    $img = [System.Drawing.Image]::FromFile($f.FullName)
    $x = ($k % $cols) * $w; $y = [math]::Floor($k / $cols) * $h
    $g.DrawImage($img, (New-Object System.Drawing.Rectangle($x, $y, $w, $h)), (New-Object System.Drawing.Rectangle(0, 0, $img.Width, [int]($img.Height * 410 / 844))), [System.Drawing.GraphicsUnit]::Pixel)
    $img.Dispose()
    $g.FillRectangle([System.Drawing.Brushes]::Black, $x, $y + $h - 13, $w, 13)
    $g.DrawString($f.BaseName, $font, [System.Drawing.Brushes]::White, $x + 1, $y + $h - 14)
    $g.DrawRectangle([System.Drawing.Pens]::White, $x, $y, $w - 1, $h - 1)
  }
  $bmp.Save((Join-Path (Get-Location) $path), [System.Drawing.Imaging.ImageFormat]::Jpeg)
  $g.Dispose(); $bmp.Dispose()
  "$path $([math]::Min($files.Count - $s * $cols * $rows, $cols * $rows))"
}
