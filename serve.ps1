param(
  [int]$Port = 8080
)

$root = $PSScriptRoot
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()

Write-Host "Serving $root"
Write-Host "Open http://localhost:$Port/"
Write-Host "Press Ctrl+C to stop."

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response

    try {
      $localPath = $request.Url.LocalPath
      if ($localPath -eq "/") {
        $localPath = "/index.html"
      }

      $relative = $localPath.TrimStart("/").Replace("/", [IO.Path]::DirectorySeparatorChar)
      $filePath = Join-Path $root $relative

      if (Test-Path $filePath -PathType Leaf) {
        $bytes = [IO.File]::ReadAllBytes($filePath)
        $ext = [IO.Path]::GetExtension($filePath).ToLower()
        $mime = switch ($ext) {
          ".html" { "text/html; charset=utf-8" }
          ".css"  { "text/css; charset=utf-8" }
          ".js"   { "application/javascript; charset=utf-8" }
          ".json" { "application/json; charset=utf-8" }
          ".png"  { "image/png" }
          ".jpg"  { "image/jpeg" }
          ".jpeg" { "image/jpeg" }
          ".svg"  { "image/svg+xml" }
          default { "application/octet-stream" }
        }

        $response.StatusCode = 200
        $response.ContentType = $mime
        $response.ContentLength64 = $bytes.Length
        $response.OutputStream.Write($bytes, 0, $bytes.Length)
        Write-Host "$($request.HttpMethod) $localPath -> 200"
      } else {
        $response.StatusCode = 404
        $msg = [Text.Encoding]::UTF8.GetBytes("404 Not Found")
        $response.OutputStream.Write($msg, 0, $msg.Length)
        Write-Host "$($request.HttpMethod) $localPath -> 404"
      }
    } finally {
      $response.Close()
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
