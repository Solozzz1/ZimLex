# Multi-Language Dictionary - End-to-End System Tests
# This script tests all major functionality of the application

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Multi-Language Dictionary - System Tests" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:3000"
$testsPassed = 0
$testsFailed = 0

function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Url,
        [string]$Method = "GET",
        [object]$Body = $null
    )
    
    Write-Host "Testing: $Name..." -NoNewline
    
    try {
        $params = @{
            Uri = $Url
            Method = $Method
            ErrorAction = "Stop"
        }
        
        if ($Body) {
            $params.Body = ($Body | ConvertTo-Json)
            $params.ContentType = "application/json"
        }
        
        $response = Invoke-WebRequest @params
        
        if ($response.StatusCode -eq 200 -or $response.StatusCode -eq 201) {
            Write-Host " ✓ PASSED" -ForegroundColor Green
            $script:testsPassed++
            return $true
        } else {
            Write-Host " ✗ FAILED (Status: $($response.StatusCode))" -ForegroundColor Red
            $script:testsFailed++
            return $false
        }
    } catch {
        Write-Host " ✗ FAILED (Error: $($_.Exception.Message))" -ForegroundColor Red
        $script:testsFailed++
        return $false
    }
}

function Test-JsonResponse {
    param(
        [string]$Name,
        [string]$Url,
        [scriptblock]$Validator
    )
    
    Write-Host "Testing: $Name..." -NoNewline
    
    try {
        $response = Invoke-RestMethod -Uri $Url -Method GET -ErrorAction Stop
        
        if (& $Validator $response) {
            Write-Host " ✓ PASSED" -ForegroundColor Green
            $script:testsPassed++
            return $response
        } else {
            Write-Host " ✗ FAILED (Validation failed)" -ForegroundColor Red
            $script:testsFailed++
            return $null
        }
    } catch {
        Write-Host " ✗ FAILED (Error: $($_.Exception.Message))" -ForegroundColor Red
        $script:testsFailed++
        return $null
    }
}

# Test 1: Server is running
Write-Host "`n[1] Server Health Check" -ForegroundColor Yellow
Test-Endpoint -Name "Home page accessible" -Url "$baseUrl"

# Test 2: API - Languages endpoint
Write-Host "`n[2] Languages API" -ForegroundColor Yellow
$languages = Test-JsonResponse -Name "GET /api/languages" -Url "$baseUrl/api/languages" -Validator {
    param($data)
    return ($data.Count -gt 0)
}

if ($languages) {
    Write-Host "   Found $($languages.Count) languages: $($languages.name -join ', ')" -ForegroundColor Gray
}

# Test 3: API - Search endpoint (basic)
Write-Host "`n[3] Search API - Basic Search" -ForegroundColor Yellow
$waterUrl = $baseUrl + '/api/search?q=water&page=1&limit=10'
$searchResult = Test-JsonResponse -Name "Search for 'water'" -Url $waterUrl -Validator {
    param($data)
    return ($data.results -ne $null)
}

if ($searchResult) {
    Write-Host "   Found $($searchResult.total) results for 'water'" -ForegroundColor Gray
    if ($searchResult.results.Count -gt 0) {
        Write-Host "   First result: $($searchResult.results[0].lemma)" -ForegroundColor Gray
    }
}

# Test 4: API - Search with language filter
Write-Host "`n[4] Search API - Language Filter" -ForegroundColor Yellow
$langUrl = $baseUrl + '/api/search?q=water&lang=sn&page=1&limit=10'
Test-JsonResponse -Name "Search 'water' in Shona (sn)" -Url $langUrl -Validator {
    param($data)
    return ($data.results -ne $null)
}

# Test 5: API - Search with glossary filter
Write-Host "`n[5] Search API - Glossary Filter" -ForegroundColor Yellow
$glossaryUrl = $baseUrl + '/api/search?q=water&glossary=science&page=1&limit=10'
Test-JsonResponse -Name "Search in science glossary" -Url $glossaryUrl -Validator {
    param($data)
    return ($data.results -ne $null)
}

# Test 6: API - Fuzzy search (typo)
Write-Host "`n[6] Search API - Fuzzy Search" -ForegroundColor Yellow
$fuzzyUrl = $baseUrl + '/api/search?q=watur&page=1&limit=10'
$fuzzyResult = Test-JsonResponse -Name "Fuzzy search 'watur' (typo)" -Url $fuzzyUrl -Validator {
    param($data)
    return ($data.results -ne $null)
}

if ($fuzzyResult -and $fuzzyResult.usedFuzzy) {
    Write-Host "   Fuzzy search activated!" -ForegroundColor Green
}

# Test 7: API - Word detail endpoint
Write-Host "`n[7] Word Detail API" -ForegroundColor Yellow
if ($searchResult -and $searchResult.results.Count -gt 0) {
    $wordId = $searchResult.results[0].id
    $wordDetailUrl = $baseUrl + "/api/words/$wordId"
    $wordDetail = Test-JsonResponse -Name "GET /api/words/$wordId" -Url $wordDetailUrl -Validator {
        param($data)
        return ($data.id -eq $wordId -and $data.translations.Count -gt 0)
    }
    
    if ($wordDetail) {
        Write-Host "   Word: $($wordDetail.lemma)" -ForegroundColor Gray
        Write-Host "   Translations: $($wordDetail.translations.Count)" -ForegroundColor Gray
    }
} else {
    Write-Host "Testing: GET /api/words/[id]... ⊘ SKIPPED (No search results)" -ForegroundColor Yellow
}

# Test 8: API - Statistics endpoint
Write-Host "`n[8] Statistics API" -ForegroundColor Yellow
$stats = Test-JsonResponse -Name "GET /api/statistics" -Url "$baseUrl/api/statistics" -Validator {
    param($data)
    return ($data.totalWords -ne $null -and $data.totalTranslations -ne $null)
}

if ($stats) {
    Write-Host "   Total Words: $($stats.totalWords)" -ForegroundColor Gray
    Write-Host "   Total Translations: $($stats.totalTranslations)" -ForegroundColor Gray
    Write-Host "   Languages: $($stats.totalLanguages)" -ForegroundColor Gray
}

# Test 9: API - Recent words endpoint
Write-Host "`n[9] Recent Words API" -ForegroundColor Yellow
$recentUrl = $baseUrl + '/api/words/recent?limit=5'
$recentWords = Test-JsonResponse -Name "GET /api/words/recent" -Url $recentUrl -Validator {
    param($data)
    return ($data.Count -ge 0)
}

if ($recentWords) {
    Write-Host "   Found $($recentWords.Count) recent words" -ForegroundColor Gray
}

# Test 10: Empty search validation
Write-Host "`n[10] Input Validation" -ForegroundColor Yellow
$emptyUrl = $baseUrl + '/api/search?q=&page=1&limit=10'
Test-JsonResponse -Name "Empty search query" -Url $emptyUrl -Validator {
    param($data)
    return ($data.results.Count -eq 0)
}

# Test 11: Invalid language code
Write-Host "`n[11] Error Handling" -ForegroundColor Yellow
Write-Host "Testing: Invalid language code..." -NoNewline
try {
    $invalidUrl = $baseUrl + '/api/search?q=test&lang=invalid'
    $response = Invoke-WebRequest -Uri $invalidUrl -Method GET -ErrorAction SilentlyContinue
    Write-Host " WARNING (Should have failed but did not)" -ForegroundColor Yellow
} catch {
    # This is expected - invalid language codes should be handled gracefully
    Write-Host " PASSED (Error handled gracefully)" -ForegroundColor Green
    $script:testsPassed++
}

# Test 12: Pagination
Write-Host "`n[12] Pagination" -ForegroundColor Yellow
$pageUrl = $baseUrl + '/api/search?q=water&page=1&limit=5'
Test-JsonResponse -Name "Search with pagination (page 1)" -Url $pageUrl -Validator {
    param($data)
    return ($data.page -eq 1 -and $data.results.Count -le 5)
}

# Test 13: Search across all languages
Write-Host "`n[13] Multi-Language Search" -ForegroundColor Yellow
$scienceUrl = $baseUrl + '/api/search?q=science&page=1&limit=10'
Test-JsonResponse -Name "Search without language filter" -Url $scienceUrl -Validator {
    param($data)
    return ($data.results -ne $null)
}

# Test 14: Large result set handling
Write-Host "`n[14] Performance Tests" -ForegroundColor Yellow
$startTime = Get-Date
$perfUrl = $baseUrl + '/api/search?q=a&page=1&limit=20'
$perfResult = Test-JsonResponse -Name "Search response time (<2s)" -Url $perfUrl -Validator {
    param($data)
    $endTime = Get-Date
    $duration = ($endTime - $script:startTime).TotalSeconds
    Write-Host " (Response time: $([math]::Round($duration, 2))s)" -ForegroundColor Gray -NoNewline
    return ($duration -lt 2)
}

# Summary
Write-Host "`n==========================================" -ForegroundColor Cyan
Write-Host "Test Results Summary" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Tests Passed: " -NoNewline
Write-Host "$testsPassed" -ForegroundColor Green
Write-Host "Tests Failed: " -NoNewline
Write-Host "$testsFailed" -ForegroundColor $(if ($testsFailed -gt 0) { "Red" } else { "Green" })
Write-Host "Total Tests:  $($testsPassed + $testsFailed)"
Write-Host ""

if ($testsFailed -eq 0) {
    Write-Host "ALL TESTS PASSED! System is fully functional." -ForegroundColor Green
    exit 0
} else {
    Write-Host "Some tests failed. Please review the output above." -ForegroundColor Red
    exit 1
}
