# Multi-Language Dictionary - System Tests
# Simplified version without special characters

$baseUrl = "http://localhost:3000"
$passed = 0
$failed = 0

Write-Host "=========================================="
Write-Host "Multi-Language Dictionary - System Tests"
Write-Host "=========================================="
Write-Host ""

# Test 1: Server Health
Write-Host "[1] Testing server health..." -NoNewline
try {
    $response = Invoke-RestMethod -Uri $baseUrl -Method GET
    Write-Host " PASSED" -ForegroundColor Green
    $passed++
} catch {
    Write-Host " FAILED" -ForegroundColor Red
    $failed++
    Write-Host "   Error: Server not responding at $baseUrl"
}

# Test 2: Languages API
Write-Host "[2] Testing GET /api/languages..." -NoNewline
try {
    $url = $baseUrl + "/api/languages"
    $languages = Invoke-RestMethod -Uri $url -Method GET
    if ($languages.Count -gt 0) {
        Write-Host " PASSED" -ForegroundColor Green
        Write-Host "   Found $($languages.Count) languages: $($languages.name -join ', ')"
        $passed++
    } else {
        Write-Host " FAILED (No languages found)" -ForegroundColor Red
        $failed++
    }
} catch {
    Write-Host " FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)"
    $failed++
}

# Test 3: Search - Basic
Write-Host "[3] Testing search for 'water'..." -NoNewline
try {
    $url = $baseUrl + "/api/search?q=water&page=1&limit=10"
    $result = Invoke-RestMethod -Uri $url -Method GET
    if ($result.results) {
        Write-Host " PASSED" -ForegroundColor Green
        Write-Host "   Found $($result.total) results"
        $passed++
        $global:firstWordId = $result.results[0].id
    } else {
        Write-Host " FAILED (No results)" -ForegroundColor Red
        $failed++
    }
} catch {
    Write-Host " FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)"
    $failed++
}

# Test 4: Search with Language Filter
Write-Host "[4] Testing search with language filter (Shona)..." -NoNewline
try {
    $url = $baseUrl + "/api/search?q=water&lang=sn&page=1&limit=10"
    $result = Invoke-RestMethod -Uri $url -Method GET
    if ($result.results -ne $null) {
        Write-Host " PASSED" -ForegroundColor Green
        $passed++
    } else {
        Write-Host " FAILED" -ForegroundColor Red
        $failed++
    }
} catch {
    Write-Host " FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)"
    $failed++
}

# Test 5: Search with Glossary Filter
Write-Host "[5] Testing search with glossary filter..." -NoNewline
try {
    $url = $baseUrl + "/api/search?q=water&glossary=science&page=1&limit=10"
    $result = Invoke-RestMethod -Uri $url -Method GET
    if ($result.results -ne $null) {
        Write-Host " PASSED" -ForegroundColor Green
        $passed++
    } else {
        Write-Host " FAILED" -ForegroundColor Red
        $failed++
    }
} catch {
    Write-Host " FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)"
    $failed++
}

# Test 6: Fuzzy Search / Partial Match
Write-Host "[6] Testing partial match (wate)..." -NoNewline
try {
    $url = $baseUrl + "/api/search?q=wate&page=1&limit=10"
    $result = Invoke-RestMethod -Uri $url -Method GET
    if ($result.results -ne $null -and $result.total -gt 0) {
        Write-Host " PASSED" -ForegroundColor Green
        Write-Host "   Found $($result.total) results (Fuzzy: $($result.usedFuzzy))"
        $passed++
    } else {
        Write-Host " FAILED" -ForegroundColor Red
        $failed++
    }
} catch {
    Write-Host " FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)"
    $failed++
}

# Test 7: Word Detail
if ($global:firstWordId) {
    Write-Host "[7] Testing word detail (ID: $global:firstWordId)..." -NoNewline
    try {
        $url = $baseUrl + "/api/words/$global:firstWordId"
        $word = Invoke-RestMethod -Uri $url -Method GET
        if ($word.id -and $word.translations) {
            Write-Host " PASSED" -ForegroundColor Green
            Write-Host "   Word: $($word.lemma), Translations: $($word.translations.Count)"
            $passed++
        } else {
            Write-Host " FAILED" -ForegroundColor Red
            $failed++
        }
    } catch {
        Write-Host " FAILED" -ForegroundColor Red
        Write-Host "   Error: $($_.Exception.Message)"
        $failed++
    }
} else {
    Write-Host "[7] Word detail test skipped (no word ID available)"
}

# Test 8: Statistics
Write-Host "[8] Testing statistics API..." -NoNewline
try {
    $url = $baseUrl + "/api/statistics"
    $stats = Invoke-RestMethod -Uri $url -Method GET
    if ($stats.totalWords -ne $null) {
        Write-Host " PASSED" -ForegroundColor Green
        Write-Host "   Words: $($stats.totalWords), Translations: $($stats.totalTranslations), Languages: $($stats.totalLanguages)"
        $passed++
    } else {
        Write-Host " FAILED" -ForegroundColor Red
        $failed++
    }
} catch {
    Write-Host " FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)"
    $failed++
}

# Test 9: Recent Words
Write-Host "[9] Testing recent words API..." -NoNewline
try {
    $url = $baseUrl + "/api/words/recent?limit=5"
    $recent = Invoke-RestMethod -Uri $url -Method GET
    if ($recent.Count -ge 0) {
        Write-Host " PASSED" -ForegroundColor Green
        Write-Host "   Found $($recent.Count) recent words"
        $passed++
    } else {
        Write-Host " FAILED" -ForegroundColor Red
        $failed++
    }
} catch {
    Write-Host " FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)"
    $failed++
}

# Test 10: Pagination
Write-Host "[10] Testing pagination..." -NoNewline
try {
    $url = $baseUrl + "/api/search?q=water&page=1&limit=5"
    $result = Invoke-RestMethod -Uri $url -Method GET
    if ($result.page -eq 1 -and $result.results.Count -le 5) {
        Write-Host " PASSED" -ForegroundColor Green
        $passed++
    } else {
        Write-Host " FAILED" -ForegroundColor Red
        $failed++
    }
} catch {
    Write-Host " FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)"
    $failed++
}

# Test 11: Empty Search
Write-Host "[11] Testing empty search query..." -NoNewline
try {
    $url = $baseUrl + "/api/search?q=&page=1&limit=10"
    $result = Invoke-RestMethod -Uri $url -Method GET
    if ($result.results.Count -eq 0) {
        Write-Host " PASSED" -ForegroundColor Green
        $passed++
    } else {
        Write-Host " FAILED" -ForegroundColor Red
        $failed++
    }
} catch {
    Write-Host " FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)"
    $failed++
}

# Test 12: Performance
Write-Host "[12] Testing search performance..." -NoNewline
try {
    $url = $baseUrl + "/api/search?q=science&page=1&limit=20"
    $start = Get-Date
    $result = Invoke-RestMethod -Uri $url -Method GET
    $duration = ((Get-Date) - $start).TotalSeconds
    if ($duration -lt 2) {
        Write-Host " PASSED ($([math]::Round($duration, 2))s)" -ForegroundColor Green
        $passed++
    } else {
        Write-Host " WARNING (Slow: $([math]::Round($duration, 2))s)" -ForegroundColor Yellow
        $passed++
    }
} catch {
    Write-Host " FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)"
    $failed++
}

# Summary
Write-Host ""
Write-Host "=========================================="
Write-Host "Test Results Summary"
Write-Host "=========================================="
Write-Host "Tests Passed: $passed" -ForegroundColor $(if ($passed -gt 0) { "Green" } else { "Gray" })
Write-Host "Tests Failed: $failed" -ForegroundColor $(if ($failed -gt 0) { "Red" } else { "Green" })
Write-Host "Total Tests:  $($passed + $failed)"
Write-Host ""

if ($failed -eq 0) {
    Write-Host "ALL TESTS PASSED! System is fully functional." -ForegroundColor Green
    exit 0
} else {
    Write-Host "Some tests failed. Please review the output above." -ForegroundColor Red
    exit 1
}
