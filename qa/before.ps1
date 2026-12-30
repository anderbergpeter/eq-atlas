Add-Type -AssemblyName System.Drawing
$a = [System.Drawing.Image]::FromFile((Join-Path (Get-Location) 'qa/pics/fr-sheet.jpg'))
$w = [int]($a.Width / 2) - 2; $h = [int]($a.Height / 2) - 2
foreach ($p in @(@('fore-utifran', 0), @('fore-inifran', 1))) {
  $b = New-Object System.Drawing.Bitmap($w, $h); $g = [System.Drawing.Graphics]::FromImage($b)
  $src = New-Object System.Drawing.Rectangle(($p[1] * ($w + 2) + 1), 1, $w, $h)
  $g.DrawImage($a, (New-Object System.Drawing.Rectangle(0, 0, $w, $h)), $src, [System.Drawing.GraphicsUnit]::Pixel)
  $b.Save((Join-Path (Get-Location) "qa/pics/shot/$($p[0]).jpg"), [System.Drawing.Imaging.ImageFormat]::Jpeg)
}
