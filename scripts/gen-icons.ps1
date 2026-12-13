Add-Type -AssemblyName System.Drawing

$srcPath = "assets\brand\app-logo.png"
$src = [System.Drawing.Image]::FromFile((Resolve-Path $srcPath))
Write-Host "Source: $($src.Width)x$($src.Height)"

function Save-Bitmap($bmp, $path) {
  $dir = Split-Path $path -Parent
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  Write-Host "  $path"
}

function Get-SquareCropRect($img) {
  $side = [Math]::Min($img.Width, $img.Height)
  $x = [int](($img.Width - $side) / 2)
  # Bias to top for portrait photos so subjects' heads keep full headroom.
  $y = if ($img.Height -gt $img.Width) { 0 } else { [int](($img.Height - $side) / 2) }
  return New-Object System.Drawing.Rectangle($x, $y, $side, $side)
}

function New-SquareBitmap($img, $size, [double]$fillRatio = 1.0) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.Clear([System.Drawing.Color]::Transparent)

  $srcRect = Get-SquareCropRect $img
  $drawSize = [int][Math]::Round($size * $fillRatio)
  $offset = [int][Math]::Round(($size - $drawSize) / 2)
  $dstRect = New-Object System.Drawing.Rectangle($offset, $offset, $drawSize, $drawSize)

  $g.DrawImage($img, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()
  return $bmp
}

function New-RoundBitmap($img, $size) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.Clear([System.Drawing.Color]::Transparent)

  $gp = New-Object System.Drawing.Drawing2D.GraphicsPath
  $gp.AddEllipse(0, 0, $size, $size)
  $g.SetClip($gp)

  $srcRect = Get-SquareCropRect $img
  $dstRect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
  $g.DrawImage($img, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)

  $gp.Dispose()
  $g.Dispose()
  return $bmp
}

function Fill-Canvas($w, $h, $color) {
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear($color)
  $g.Dispose()
  return $bmp
}

function Sample-EdgeColor($img) {
  $bmp = New-Object System.Drawing.Bitmap($img)
  $sumR = 0L; $sumG = 0L; $sumB = 0L; $n = 0L
  $margin = 20
  $step = [Math]::Max(4, [int]($bmp.Width / 24))
  for ($y = $margin; $y -lt [Math]::Min($bmp.Height, 120); $y += $step) {
    for ($x = $margin; $x -lt [Math]::Min($bmp.Width, 160); $x += $step) {
      $px = $bmp.GetPixel($x, $y)
      $sumR += $px.R; $sumG += $px.G; $sumB += $px.B; $n++
    }
  }
  $bmp.Dispose()
  if ($n -gt 0) {
    return [System.Drawing.Color]::FromArgb(255, [int]($sumR / $n), [int]($sumG / $n), [int]($sumB / $n))
  }
  return [System.Drawing.Color]::FromArgb(255, 244, 228, 212)
}

$bgColor = Sample-EdgeColor $src
Write-Host "Background color: $($bgColor.R),$($bgColor.G),$($bgColor.B)"

$outImages = "assets\images"
$mipBase   = "android\app\src\main\res"
# Adaptive icons mask to a 72dp window inside a 108dp canvas (~66.7%); 0.80 fills the mask while preserving headroom.
$adaptiveFillRatio = 0.80

# ---------- 1. app icon.png (1024) ----------
$icon = New-SquareBitmap $src 1024 1.0
Save-Bitmap $icon "$outImages\icon.png"
$icon.Dispose()

# ---------- 2. android adaptive foreground (1024) ----------
$fg = New-SquareBitmap $src 1024 $adaptiveFillRatio
Save-Bitmap $fg "$outImages\android-icon-foreground.png"
$fg.Dispose()

# ---------- 3. android adaptive background (solid color, 1024) ----------
$bg = Fill-Canvas 1024 1024 $bgColor
Save-Bitmap $bg "$outImages\android-icon-background.png"
$bg.Dispose()

# ---------- 4. splash icons (512) ----------
$splash = New-SquareBitmap $src 512 1.0
Save-Bitmap $splash "$outImages\splash-icon.png"
Save-Bitmap $splash "$outImages\splash-icon-dark.png"
$splash.Dispose()

# ---------- 5. favicon (64) ----------
$fav = New-SquareBitmap $src 64 1.0
Save-Bitmap $fav "$outImages\favicon.png"
$fav.Dispose()

# ---------- 6. mipmap launcher icons (png replacing webp) ----------
$densities = @(
  @{ name="mdpi";    s=48;  a=72 },
  @{ name="hdpi";    s=72;  a=108 },
  @{ name="xhdpi";   s=96;  a=144 },
  @{ name="xxhdpi";  s=144; a=216 },
  @{ name="xxxhdpi"; s=192; a=288 }
)
foreach ($d in $densities) {
  $folder = "$mipBase\mipmap-$($d.name)"
  foreach ($oldWebp in @("ic_launcher.webp", "ic_launcher_round.webp")) {
    $oldPath = Join-Path $folder $oldWebp
    if (Test-Path $oldPath) {
      Remove-Item $oldPath -Force
      Write-Host "  removed $oldPath"
    }
  }

  # ic_launcher (full square crop)
  $launcher = New-SquareBitmap $src $d.s 1.0
  Save-Bitmap $launcher "$folder\ic_launcher.png"
  $launcher.Dispose()

  # ic_launcher_round (circle crop)
  $roundBmp = New-RoundBitmap $src $d.s
  Save-Bitmap $roundBmp "$folder\ic_launcher_round.png"
  $roundBmp.Dispose()

  # adaptive layers at adaptive size
  $afg = New-SquareBitmap $src $d.a $adaptiveFillRatio
  Save-Bitmap $afg "$folder\ic_launcher_foreground.png"
  $afg.Dispose()

  $abg = Fill-Canvas $d.a $d.a $bgColor
  Save-Bitmap $abg "$folder\ic_launcher_background.png"
  $abg.Dispose()
}

# ---------- 7. anydpi adaptive xml ----------
$anydpi = "$mipBase\mipmap-anydpi-v26"
if (-not (Test-Path $anydpi)) { New-Item -ItemType Directory -Path $anydpi -Force | Out-Null }
$xml = @"
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
"@
[System.IO.File]::WriteAllText((Join-Path (Resolve-Path $anydpi) "ic_launcher.xml"), $xml, (New-Object System.Text.UTF8Encoding($false)))
[System.IO.File]::WriteAllText((Join-Path (Resolve-Path $anydpi) "ic_launcher_round.xml"), $xml, (New-Object System.Text.UTF8Encoding($false)))
Write-Host "  $anydpi\ic_launcher.xml / ic_launcher_round.xml"

$src.Dispose()
Write-Host "DONE - all icons generated."
