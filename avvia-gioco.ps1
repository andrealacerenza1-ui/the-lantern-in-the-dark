# Local launcher for The Lantern in the Dark.
# Uses only Windows PowerShell and .NET; no Python or installation required.

$ErrorActionPreference = "Stop"
$root = (Resolve-Path -LiteralPath $PSScriptRoot).Path
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)

$mime = @{
    ".html" = "text/html; charset=utf-8"
    ".htm"  = "text/html; charset=utf-8"
    ".js"   = "text/javascript; charset=utf-8"
    ".mjs"  = "text/javascript; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".webp" = "image/webp"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".gif"  = "image/gif"
    ".svg"  = "image/svg+xml"
    ".mp3"  = "audio/mpeg"
    ".ogg"  = "audio/ogg"
    ".wav"  = "audio/wav"
    ".ico"  = "image/x-icon"
    ".wasm" = "application/wasm"
}

try {
    $listener.Start()
    $port = ([System.Net.IPEndPoint]$listener.LocalEndpoint).Port
    $url = "http://127.0.0.1:$port/"
    Write-Host ""
    Write-Host "THE LANTERN IN THE DARK" -ForegroundColor Cyan
    Write-Host "Il gioco si sta aprendo nel browser..." -ForegroundColor Green
    Write-Host "Indirizzo: $url"
    Write-Host "Lascia aperta questa finestra mentre giochi." -ForegroundColor Yellow
    Write-Host "Per chiudere il gioco, torna qui e premi CTRL+C."
    Start-Process $url

    while ($listener) {
        $client = $listener.AcceptTcpClient()
        try {
            $client.ReceiveTimeout = 10000
            $stream = $client.GetStream()
            $reader = [System.IO.StreamReader]::new($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
            $requestLine = $reader.ReadLine()
            while (($header = $reader.ReadLine()) -ne $null -and $header -ne "") { }

            if ([string]::IsNullOrWhiteSpace($requestLine)) {
                $client.Close()
                continue
            }

            $parts = $requestLine.Split(" ")
            $method = $parts[0]
            $target = $parts[1]
            $requestPath = [Uri]::UnescapeDataString(($target -split "\?", 2)[0])
            if ($requestPath -eq "/") { $requestPath = "/index.html" }

            $relative = $requestPath.TrimStart("/")
            $relative = $relative.Replace("/", [System.IO.Path]::DirectorySeparatorChar)
            $filePath = [System.IO.Path]::GetFullPath((Join-Path $root $relative))
            $rootPrefix = $root.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar

            $status = "200 OK"
            $body = [byte[]]@()
            $contentType = "application/octet-stream"

            if (-not $filePath.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $filePath -PathType Leaf)) {
                $status = "404 Not Found"
                $body = [System.Text.Encoding]::UTF8.GetBytes("404 - File non trovato")
                $contentType = "text/plain; charset=utf-8"
            } elseif ($method -ne "GET" -and $method -ne "HEAD") {
                $status = "405 Method Not Allowed"
                $body = [System.Text.Encoding]::UTF8.GetBytes("Metodo non supportato")
                $contentType = "text/plain; charset=utf-8"
            } else {
                $body = [System.IO.File]::ReadAllBytes($filePath)
                $extension = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
                if ($mime.ContainsKey($extension)) { $contentType = $mime[$extension] }
            }

            $length = $body.Length
            $crlf = [string][char]13 + [string][char]10
            $headerText = "HTTP/1.1 $status" + $crlf +
                "Content-Type: $contentType" + $crlf +
                "Content-Length: $length" + $crlf +
                "Cache-Control: no-cache" + $crlf +
                "Connection: close" + $crlf + $crlf
            $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($headerText)
            $stream.Write($headerBytes, 0, $headerBytes.Length)
            if ($method -ne "HEAD" -and $body.Length -gt 0) {
                $stream.Write($body, 0, $body.Length)
            }
            $stream.Flush()
            $reader.Dispose()
        } catch {
            # Ignore a single failed browser request and keep the local server running.
        } finally {
            if ($client) { $client.Close() }
        }
    }
} catch {
    Write-Host ""
    Write-Host "Impossibile avviare il server locale: $($_.Exception.Message)" -ForegroundColor Red
    throw
} finally {
    if ($listener) { $listener.Stop() }
}
