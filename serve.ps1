param([int]$Port = 8080)
$root = (Get-Location).Path
$prefix = "http://127.0.0.1:$Port/"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)
try {
  $listener.Start()
  Write-Host "Serving $root on $prefix"
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    $rel = [Uri]::UnescapeDataString($req.Url.AbsolutePath).TrimStart('/')
    if ($rel -eq '') { $rel = 'index.html' }
    $path = Join-Path $root $rel
    if (-not (Test-Path $path) -or (Get-Item $path).PSIsContainer) {
      $res.StatusCode = 404
      $msg = [System.Text.Encoding]::UTF8.GetBytes("404 not found: $rel")
      $res.ContentLength64 = $msg.Length
      $res.OutputStream.Write($msg, 0, $msg.Length)
      $res.Close()
      continue
    }
    $ext = [System.IO.Path]::GetExtension($path).ToLower()
    $mime = switch ($ext) {
      '.html' { 'text/html; charset=utf-8' }
      '.css'  { 'text/css; charset=utf-8' }
      '.js'   { 'application/javascript; charset=utf-8' }
      '.svg'  { 'image/svg+xml' }
      '.png'  { 'image/png' }
      '.jpg'  { 'image/jpeg' }
      '.json' { 'application/json; charset=utf-8' }
      default { 'application/octet-stream' }
    }
    $res.ContentType = $mime
    $bytes = [System.IO.File]::ReadAllBytes($path)
    $res.ContentLength64 = $bytes.Length
    $res.OutputStream.Write($bytes, 0, $bytes.Length)
    $res.Close()
  }
}
finally {
  $listener.Stop()
  $listener.Close()
}
