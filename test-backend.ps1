#!/usr/bin/env pwsh

# ANATOMY AI - STAGE 2 BACKEND INTEGRATION TEST
# Live testing against PostgreSQL database

$ApiBase = "http://localhost:5000/api/v1"
$Results = @()
$AuthToken = ""
$StudentId = ""
$SystemId = ""
$TopicId = ""

function Test-Endpoint {
    param(
        [string]$TestName,
        [string]$Method,
        [string]$Endpoint,
        [hashtable]$Body = $null,
        [hashtable]$Headers = @{}
    )
    
    $url = "$ApiBase$Endpoint"
    $start = Get-Date
    
    try {
        $params = @{
            Uri = $url
            Method = $Method
            ContentType = "application/json"
            Headers = $Headers
            UseBasicParsing = $true
            ErrorAction = "Stop"
        }
        
        if ($AuthToken) {
            $params.Headers["Authorization"] = "Bearer $AuthToken"
        }
        
        if ($Body) {
            $params.Body = $Body | ConvertTo-Json
        }
        
        $response = Invoke-WebRequest @params
        $duration = (Get-Date) - $start
        
        $data = $response.Content | ConvertFrom-Json
        
        $result = @{
            Name = $TestName
            Status = "PASS"
            StatusCode = $response.StatusCode
            Duration = $duration.TotalMilliseconds
            Data = $data
        }
    }
    catch {
        $duration = (Get-Date) - $start
        $errorMsg = $_.Exception.Response.StatusCode.value__ ?? $_.Exception.Message
        
        $result = @{
            Name = $TestName
            Status = "FAIL"
            StatusCode = $errorMsg
            Duration = $duration.TotalMilliseconds
            Error = $_.Exception.Message
        }
    }
    
    $Results += $result
    return $result
}

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "ANATOMY AI - BACKEND INTEGRATION TESTS" -ForegroundColor Cyan
Write-Host "============================================`n" -ForegroundColor Cyan

# TEST 1: Health Check
Write-Host "Test 1: API Health Endpoint" -ForegroundColor Yellow
$health = Test-Endpoint -TestName "Health Check" -Method "GET" -Endpoint "/health"
Write-Host "Result: $($health.Status) | Status Code: $($health.StatusCode) | Duration: $($health.Duration)ms`n"

# TEST 2: Student Login
Write-Host "Test 2: Student Authentication" -ForegroundColor Yellow
$loginBody = @{
    email = "student@example.com"
    password = "student123"
}
$login = Test-Endpoint -TestName "Student Login" -Method "POST" -Endpoint "/auth/login" -Body $loginBody
Write-Host "Result: $($login.Status) | Status Code: $($login.StatusCode) | Duration: $($login.Duration)ms"
if ($login.Status -eq "PASS") {
    $AuthToken = $login.Data.token
    $StudentId = $login.Data.user.id
    Write-Host "✓ Token acquired: $($AuthToken.Substring(0, 20))..." -ForegroundColor Green
    Write-Host "✓ Student ID: $StudentId`n" -ForegroundColor Green
} else {
    Write-Host "✗ Login failed: $($login.Error)`n" -ForegroundColor Red
}

# TEST 3: Get Current User
Write-Host "Test 3: Get Current User (Protected)" -ForegroundColor Yellow
$currentUser = Test-Endpoint -TestName "Get Current User" -Method "GET" -Endpoint "/auth/me"
Write-Host "Result: $($currentUser.Status) | Status Code: $($currentUser.StatusCode) | Duration: $($currentUser.Duration)ms"
if ($currentUser.Status -eq "PASS") {
    Write-Host "✓ User: $($currentUser.Data.user.fullName) | Email: $($currentUser.Data.user.email)`n" -ForegroundColor Green
} else {
    Write-Host "✗ Failed: $($currentUser.Error)`n" -ForegroundColor Red
}

# TEST 4: Get All Anatomy Systems
Write-Host "Test 4: GET All Anatomy Systems" -ForegroundColor Yellow
$systems = Test-Endpoint -TestName "Get Systems" -Method "GET" -Endpoint "/systems"
Write-Host "Result: $($systems.Status) | Status Code: $($systems.StatusCode) | Duration: $($systems.Duration)ms"
if ($systems.Status -eq "PASS") {
    $SystemId = $systems.Data.data[0].id
    Write-Host "✓ Found $($systems.Data.data.Count) systems | First ID: $SystemId`n" -ForegroundColor Green
} else {
    Write-Host "✗ Failed: $($systems.Error)`n" -ForegroundColor Red
}

# TEST 5: Get Individual System Details
if ($SystemId) {
    Write-Host "Test 5: GET Individual System Details" -ForegroundColor Yellow
    $systemDetail = Test-Endpoint -TestName "Get System Detail" -Method "GET" -Endpoint "/systems/$SystemId"
    Write-Host "Result: $($systemDetail.Status) | Status Code: $($systemDetail.StatusCode) | Duration: $($systemDetail.Duration)ms"
    if ($systemDetail.Status -eq "PASS") {
        Write-Host "✓ System: $($systemDetail.Data.data.name) | Topics: $($systemDetail.Data.data.topics.Count)`n" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed: $($systemDetail.Error)`n" -ForegroundColor Red
    }
}

# TEST 6: Get Anatomy Topics
Write-Host "Test 6: GET Anatomy Topics" -ForegroundColor Yellow
$topics = Test-Endpoint -TestName "Get Topics" -Method "GET" -Endpoint "/topics"
Write-Host "Result: $($topics.Status) | Status Code: $($topics.StatusCode) | Duration: $($topics.Duration)ms"
if ($topics.Status -eq "PASS") {
    $TopicId = $topics.Data.data[0].id
    Write-Host "✓ Found $($topics.Data.data.Count) topics | First ID: $TopicId`n" -ForegroundColor Green
} else {
    Write-Host "✗ Failed: $($topics.Error)`n" -ForegroundColor Red
}

# TEST 7: Get Individual Topic Details
if ($TopicId) {
    Write-Host "Test 7: GET Individual Topic Details" -ForegroundColor Yellow
    $topicDetail = Test-Endpoint -TestName "Get Topic Detail" -Method "GET" -Endpoint "/topics/$TopicId"
    Write-Host "Result: $($topicDetail.Status) | Status Code: $($topicDetail.StatusCode) | Duration: $($topicDetail.Duration)ms"
    if ($topicDetail.Status -eq "PASS") {
        Write-Host "✓ Topic: $($topicDetail.Data.data.title)`n" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed: $($topicDetail.Error)`n" -ForegroundColor Red
    }
}

# TEST 8: Search Anatomy Content
Write-Host "Test 8: Search Anatomy Content" -ForegroundColor Yellow
$search = Test-Endpoint -TestName "Search" -Method "GET" -Endpoint "/search?q=heart"
Write-Host "Result: $($search.Status) | Status Code: $($search.StatusCode) | Duration: $($search.Duration)ms"
if ($search.Status -eq "PASS") {
    Write-Host "✓ Found $($search.Data.data.Count) results`n" -ForegroundColor Green
} else {
    Write-Host "✗ Failed: $($search.Error)`n" -ForegroundColor Red
}

# TEST 9: Get Student Learning Progress (Protected)
if ($StudentId) {
    Write-Host "Test 9: GET Student Learning Progress (Protected)" -ForegroundColor Yellow
    $progress = Test-Endpoint -TestName "Get Progress" -Method "GET" -Endpoint "/progress/user/$StudentId"
    Write-Host "Result: $($progress.Status) | Status Code: $($progress.StatusCode) | Duration: $($progress.Duration)ms"
    if ($progress.Status -eq "PASS") {
        Write-Host "✓ Found $($progress.Data.data.Count) progress records`n" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed: $($progress.Error)`n" -ForegroundColor Red
    }
}

# TEST 10: Admin Authorization Check
Write-Host "Test 10: Admin Authorization Check" -ForegroundColor Yellow
$adminTest = Test-Endpoint -TestName "Admin Check" -Method "POST" -Endpoint "/systems" -Body @{ name = "Test" }
Write-Host "Result: $($adminTest.Status) | Status Code: $($adminTest.StatusCode) | Duration: $($adminTest.Duration)ms"
if ($adminTest.Status -eq "FAIL" -and $adminTest.StatusCode -eq 403) {
    Write-Host "✓ Correctly rejected student access to admin endpoint`n" -ForegroundColor Green
} else {
    Write-Host "✗ Authorization check failed`n" -ForegroundColor Red
}

# TEST 11: Invalid Token
Write-Host "Test 11: Invalid Token Handling" -ForegroundColor Yellow
$invalidTokenHeaders = @{ Authorization = "Bearer invalid_token_12345" }
$invalidToken = Test-Endpoint -TestName "Invalid Token" -Method "GET" -Endpoint "/auth/me" -Headers $invalidTokenHeaders
Write-Host "Result: $($invalidToken.Status) | Status Code: $($invalidToken.StatusCode) | Duration: $($invalidToken.Duration)ms"
if ($invalidToken.Status -eq "FAIL" -and $invalidToken.StatusCode -eq 401) {
    Write-Host "✓ Correctly rejected invalid token`n" -ForegroundColor Green
} else {
    Write-Host "✗ Token validation failed`n" -ForegroundColor Red
}

# SUMMARY
Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "TEST SUMMARY" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan

$passed = ($Results | Where-Object { $_.Status -eq "PASS" }).Count
$failed = ($Results | Where-Object { $_.Status -eq "FAIL" }).Count
$total = $Results.Count

Write-Host "`nTotal Tests: $total" -ForegroundColor White
Write-Host "Passed: $passed" -ForegroundColor Green
Write-Host "Failed: $failed" -ForegroundColor $(if ($failed -gt 0) { "Red" } else { "Green" })

Write-Host "`n--- DETAILED RESULTS ---`n" -ForegroundColor Yellow
$Results | ForEach-Object {
    $statusColor = if ($_.Status -eq "PASS") { "Green" } else { "Red" }
    Write-Host "$($_.Name): $($_.Status)" -ForegroundColor $statusColor
    if ($_.Error) {
        Write-Host "  Error: $($_.Error)" -ForegroundColor Gray
    }
}

Write-Host "`n============================================`n" -ForegroundColor Cyan
