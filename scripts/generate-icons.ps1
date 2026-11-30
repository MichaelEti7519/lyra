param(
    [string]$TargetDir = "public\icons"
)

if (-not (Test-Path $TargetDir)) {
    New-Item -ItemType Directory -Force -Path $TargetDir | Out-Null
}

Add-Type -AssemblyName System.Drawing

function Draw-LyraIcon {
    param(
        [int]$CanvasSize,
        [string]$OutputPath,
        [bool]$IsMaskable = $false
    )

    $bmp = New-Object System.Drawing.Bitmap($CanvasSize, $CanvasSize)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    # Background fill
    $bgColor = [System.Drawing.ColorTranslator]::FromHtml('#0b0b0f')
    $bgBrush = New-Object System.Drawing.SolidBrush($bgColor)
    $g.FillRectangle($bgBrush, 0, 0, $CanvasSize, $CanvasSize)

    # Ambient radial glow in center
    $glowPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $glowPath.AddEllipse(0, 0, $CanvasSize, $CanvasSize)
    $glowBrush = New-Object System.Drawing.Drawing2D.PathGradientBrush($glowPath)
    $glowBrush.CenterColor = [System.Drawing.Color]::FromArgb(60, 139, 92, 246)
    $glowBrush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 11, 11, 15))
    $g.FillEllipse($glowBrush, 0, 0, $CanvasSize, $CanvasSize)

    # Scale factor
    $baseScale = if ($IsMaskable) { 0.65 } else { 0.80 }
    $scale = ($CanvasSize / 32.0) * $baseScale
    $offsetX = ($CanvasSize - (32.0 * $scale)) / 2.0
    $offsetY = ($CanvasSize - (32.0 * $scale)) / 2.0

    # Draw outer ring
    $ringPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(90, 255, 255, 255), [Math]::Max(1.5, 1.25 * $scale))
    $g.DrawEllipse($ringPen, [float]($offsetX + 1.5 * $scale), [float]($offsetY + 1.5 * $scale), [float](29.0 * $scale), [float](29.0 * $scale))

    # Draw outer lyre curve
    $outerPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $outerPath.AddBezier(
        [float]($offsetX + 9.0 * $scale), [float]($offsetY + 10.0 * $scale),
        [float]($offsetX + 9.0 * $scale), [float]($offsetY + 19.5 * $scale),
        [float]($offsetX + 13.0 * $scale), [float]($offsetY + 24.0 * $scale),
        [float]($offsetX + 16.0 * $scale), [float]($offsetY + 24.0 * $scale)
    )
    $outerPath.AddBezier(
        [float]($offsetX + 16.0 * $scale), [float]($offsetY + 24.0 * $scale),
        [float]($offsetX + 19.0 * $scale), [float]($offsetY + 24.0 * $scale),
        [float]($offsetX + 23.0 * $scale), [float]($offsetY + 19.5 * $scale),
        [float]($offsetX + 23.0 * $scale), [float]($offsetY + 10.0 * $scale)
    )
    $outerPen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#f5f5f9'), [Math]::Max(2.0, 1.75 * $scale))
    $outerPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $outerPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $g.DrawPath($outerPen, $outerPath)

    # Draw inner lyre curve
    $innerPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $innerPath.AddBezier(
        [float]($offsetX + 13.0 * $scale), [float]($offsetY + 11.0 * $scale),
        [float]($offsetX + 13.0 * $scale), [float]($offsetY + 18.0 * $scale),
        [float]($offsetX + 14.5 * $scale), [float]($offsetY + 21.0 * $scale),
        [float]($offsetX + 16.0 * $scale), [float]($offsetY + 21.0 * $scale)
    )
    $innerPath.AddBezier(
        [float]($offsetX + 16.0 * $scale), [float]($offsetY + 21.0 * $scale),
        [float]($offsetX + 17.5 * $scale), [float]($offsetY + 21.0 * $scale),
        [float]($offsetX + 19.0 * $scale), [float]($offsetY + 18.0 * $scale),
        [float]($offsetX + 19.0 * $scale), [float]($offsetY + 11.0 * $scale)
    )
    $accentColor = [System.Drawing.ColorTranslator]::FromHtml('#a78bfa')
    $innerPen = New-Object System.Drawing.Pen($accentColor, [Math]::Max(1.5, 1.35 * $scale))
    $innerPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $innerPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $g.DrawPath($innerPen, $innerPath)

    # Accent center dot
    $dotBrush = New-Object System.Drawing.SolidBrush($accentColor)
    $dotR = 1.75 * $scale
    $g.FillEllipse($dotBrush, [float]($offsetX + 16.0 * $scale - $dotR), [float]($offsetY + 13.5 * $scale - $dotR), [float]($dotR * 2.0), [float]($dotR * 2.0))

    # Top crossbar
    $barPen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#ffffff'), [Math]::Max(1.5, 1.4 * $scale))
    $barPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $barPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $g.DrawLine($barPen, [float]($offsetX + 8.0 * $scale), [float]($offsetY + 10.0 * $scale), [float]($offsetX + 24.0 * $scale), [float]($offsetY + 10.0 * $scale))

    # Save to file
    $bmp.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)

    $ringPen.Dispose()
    $outerPen.Dispose()
    $innerPen.Dispose()
    $barPen.Dispose()
    $dotBrush.Dispose()
    $glowBrush.Dispose()
    $glowPath.Dispose()
    $bgBrush.Dispose()
    $g.Dispose()
    $bmp.Dispose()
    Write-Output "Generated: $OutputPath"
}

Draw-LyraIcon -CanvasSize 192 -OutputPath "$TargetDir\icon-192.png"
Draw-LyraIcon -CanvasSize 512 -OutputPath "$TargetDir\icon-512.png"
Draw-LyraIcon -CanvasSize 512 -OutputPath "$TargetDir\icon-maskable-512.png" -IsMaskable $true
Write-Output "All icons ready!"
