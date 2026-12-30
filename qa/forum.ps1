# a jpg under the forum's limit (97.7 kB, any width): the widest that still looks good. pwsh qa/forum.ps1 <in> <out>
param($in, $out)
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile((Resolve-Path $in)); $enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
foreach ($w in 1600, 1440, 1280, 1152, 1024) {
  $h = [int]($src.Height * $w / $src.Width); $b = New-Object System.Drawing.Bitmap($w, $h); $g = [System.Drawing.Graphics]::FromImage($b); $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.DrawImage($src, 0, 0, $w, $h); $g.Dispose()
  foreach ($q in 86, 82, 78, 74) {
    $p = New-Object System.Drawing.Imaging.EncoderParameters(1); $p.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$q); $m = New-Object System.IO.MemoryStream; $b.Save($m, $enc, $p)
    if ($m.Length -le 97000) { [System.IO.File]::WriteAllBytes((Join-Path (Get-Location) $out), $m.ToArray()); "$out ${w}x$h q$q $($m.Length) bytes"; $src.Dispose(); exit }
  }
}
'did not fit'
