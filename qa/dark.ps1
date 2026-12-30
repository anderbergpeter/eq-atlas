# pictures that are almost wholly black (upper middle part): pwsh qa/dark.ps1 folder
param($dir)
Add-Type -AssemblyName System.Drawing
$n=0; foreach($f in Get-ChildItem $dir -Filter *.jpg){ $b=[System.Drawing.Bitmap]::new($f.FullName); $s=0; $c=0; for($x=10;$x -lt $b.Width;$x+=[int]($b.Width/20)){ for($y=[int]($b.Height*0.12);$y -lt $b.Height*0.45;$y+=[int]($b.Height/40)){ $p=$b.GetPixel($x,$y); $s+=($p.R+$p.G+$p.B)/3; $c++ } }; $b.Dispose(); $n++; if($s/$c -lt 12){ "$($f.Name) $([math]::Round($s/$c,1))" } }
"checked $n"
