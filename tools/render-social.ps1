# Optional on Windows. Run after node tools/site.mjs build to typeset the PNG link previews.
using namespace System.Drawing
using namespace System.Drawing.Drawing2D

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$folder = Join-Path $root 'assets/img/social'
[void][IO.Directory]::CreateDirectory($folder)
$paper = [SolidBrush]::new([ColorTranslator]::FromHtml('#f8f6ef'))
$ink = [SolidBrush]::new([ColorTranslator]::FromHtml('#191916'))
$orange = [SolidBrush]::new([ColorTranslator]::FromHtml('#f44921'))
$orangeInk = [SolidBrush]::new([ColorTranslator]::FromHtml('#b83214'))
$brand = [Font]::new('Arial', 30, [FontStyle]::Bold, [GraphicsUnit]::Pixel)
$mono = [Font]::new('Consolas', 25, [FontStyle]::Bold, [GraphicsUnit]::Pixel)
$italic = [Font]::new('Georgia', 36, [FontStyle]::Italic, [GraphicsUnit]::Pixel)
$rule = [Pen]::new($ink, 2)
$stripe = [Pen]::new($paper, 6)

function Draw-WordmarkStar([Graphics]$g, [int]$x, [int]$y, [int]$size, [Brush]$fill) {
  $state = $g.Save()
  $g.TranslateTransform($x,$y)
  $scale = $size / 32
  $g.ScaleTransform($scale,$scale)
  for ($i = 0; $i -lt 4; $i++) {
    $g.FillRectangle($fill,-2.8,-16,5.6,32)
    $g.RotateTransform(45)
  }
  $g.FillEllipse($paper,-3,-3,6,6)
  $g.Restore($state)
}

function Draw-Headline([Graphics]$g, [string]$title) {
  for ($px = 106; $px -ge 36; $px -= 2) {
    $font = [Font]::new('Arial', $px, [FontStyle]::Bold, [GraphicsUnit]::Pixel)
    try {
      $rows = @()
      $line = ''
      foreach ($word in $title.Split(' ')) {
        $test = ($line + ' ' + $word).Trim()
        if ($line -and $g.MeasureString($test,$font).Width -gt 710) {
          $rows += $line
          $line = $word
        } else {
          $line = $test
        }
      }
      $rows += $line
      if (($rows.Count * $px) -gt 242 -or ($rows | Where-Object { $g.MeasureString($_,$font).Width -gt 710 })) { continue }
      $y = 287 - ($px * $rows.Count * 0.53)
      foreach ($row in $rows) {
        $g.DrawString($row,$font,$ink,[float](62 - $px * 0.14),[float]$y)
        $y += $px * 1.03
      }
      return
    } finally { $font.Dispose() }
  }
  throw "Headline too long for social card $title"
}

function Write-Card([string]$path, [string]$title, [string]$subtitle) {
  $bitmap = [Bitmap]::new(1200,630)
  $g = [Graphics]::FromImage($bitmap)
  $sun = [GraphicsPath]::new()
  try {
    $g.SmoothingMode = [SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [Text.TextRenderingHint]::AntiAliasGridFit
    $g.Clear($paper.Color)
    Draw-WordmarkStar $g 84 79 46 $orange
    $g.DrawString('MTTCNNNG',$brand,$ink,118,61)
    $g.DrawLine($rule,64,130,1136,130)
    $g.DrawLine($rule,64,500,1136,500)
    $sun.AddEllipse(800,154,324,324)
    $g.FillPath($orange,$sun)
    $g.SetClip($sun)
    $g.SetClip([Rectangle]::new(800,318,324,162),[CombineMode]::Intersect)
    for ($x = 540; $x -lt 1140; $x += 23) {
      $g.DrawLine($stripe,$x,487,($x + 230),310)
    }
    $g.ResetClip()
    Draw-WordmarkStar $g 867 377 165 $ink
    Draw-Headline $g $title
    $g.DrawString($subtitle, $italic, $ink, 60, 531)
    $g.DrawString('mttcnnng.com',$mono,$orangeInk,966,542)
    $bitmap.Save($path,[Imaging.ImageFormat]::Png)
  } finally {
    $sun.Dispose()
    $g.Dispose()
    $bitmap.Dispose()
  }
}

$files = @('index.html','404.html')
foreach ($directory in 'builds','ideas','startups','archive','notes','journey','contact','workbench','domains-for-sale','about-this-site') {
  $files += (Get-ChildItem -LiteralPath (Join-Path $root $directory) -Filter index.html -File -Recurse).FullName
}

$count = 0
foreach ($file in $files) {
  $path = [IO.Path]::GetFullPath($file, $root)
  $html = [IO.File]::ReadAllText($path)
  if ($html -notmatch 'property="og:image" content="https://mttcnnng\.com/assets/img/social/([a-z0-9-]+\.png)"') { continue }
  $name = $Matches[1]
  if ($html -notmatch 'property="og:image:alt" content="([^"]+)"') { throw "Missing card text in $path" }
  $copy = [Net.WebUtility]::HtmlDecode($Matches[1]) -split ' — ', 2
  Write-Card (Join-Path $folder $name) $copy[0] $copy[1]
  $count++
}
foreach ($item in $paper,$ink,$orange,$orangeInk,$brand,$mono,$italic,$rule,$stripe) { $item.Dispose() }
Write-Output "Typeset $count social cards."
