# Test script for deployed Supabase Edge Functions

$deptHeadToken = "eyJhbGciOiJIUzI1NiIsImtpZCI6IlBwcm1TMENKdG55SndPMTgiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2RnZmZtaXRqbGh2Z3dnZXNvaG1oLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiIzOGRhYmJiZi1iMzAxLTQ2MmMtOGM2Zi0yMzg0NTJkNzVjZDYiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzU2NDAzNDIwLCJpYXQiOjE3NTYzOTk4MjAsImVtYWlsIjoia2FtYXJ1emFtYW5hQGpnLmNvbS5teSIsInBob25lIjoiIiwiYXBwX21ldGFkYXRhIjp7InByb3ZpZGVyIjoiZW1haWwiLCJwcm92aWRlcnMiOlsiZW1haWwiXX0sInVzZXJfbWV0YWRhdGEiOnsiZW1haWxfdmVyaWZpZWQiOnRydWV9LCJyb2xlIjoiYXV0aGVudGljYXRlZCIsImFhbCI6ImFhbDEiLCJhbXIiOlt7Im1ldGhvZCI6InBhc3N3b3JkIiwidGltZXN0YW1wIjoxNzU2Mzk5ODIwfV0sInNlc3Npb25faWQiOiIzYjkyNWZlMy0yMmNjLTRkNTctODk2MC00YmZiY2IyZDdiM2QiLCJpc19hbm9ueW1vdXMiOmZhbHNlfQ.qjKKO1qIvbEbtNVxceaqM-xIkuk47qjSnbFkAqOWg3o"

# Test with your email - this will send a real invitation email!
$invitePayload = @{
    email = "psharma3_be21@thapar.edu"  # You can change this to your email for testing
    employee_id = "emp-test-001"
    employee_name = "Test User"
    first_name = "Test"
    last_name = "User"
    department = "Production"
} | ConvertTo-Json

$ensureProfilePayload = @{
    email = "moodbidris@jg.com.my"
    name = "Sudheendra"
    first_name = "Sudheendra"
    last_name = ""
    role = "department_head"
} | ConvertTo-Json

Write-Host "=== Testing Deployed Edge Functions ===" -ForegroundColor Green
Write-Host "Note: invite-superintendent will send a REAL email invitation!" -ForegroundColor Yellow
Write-Host ""

Write-Host "1. Testing invite-superintendent function..." -ForegroundColor Yellow
Write-Host "Target email: $($invitePayload | ConvertFrom-Json | Select-Object -ExpandProperty email)" -ForegroundColor Cyan
try {
    $inviteResponse = Invoke-RestMethod -Uri "https://dgffmitjlhvgwgesohmh.functions.supabase.co/invite-superintendent" -Method POST -Headers @{
        "Authorization" = "Bearer $deptHeadToken"
        "Content-Type" = "application/json"
    } -Body $invitePayload
    
    Write-Host "SUCCESS: invite-superintendent" -ForegroundColor Green
    Write-Host "Response: $($inviteResponse | ConvertTo-Json -Depth 3)" -ForegroundColor White
    
    # Validate the response structure
    if ($inviteResponse.success -eq $true -and $inviteResponse.user_id) {
        Write-Host "✅ User invited successfully with ID: $($inviteResponse.user_id)" -ForegroundColor Green
        Write-Host "✅ Profile should be created with company_id and department" -ForegroundColor Green
        Write-Host "📧 Check your email for the invitation!" -ForegroundColor Cyan
        
        # Wait a moment for profile creation to complete
        Write-Host "⏳ Waiting for profile creation..." -ForegroundColor Yellow
        Start-Sleep -Seconds 2
        
        # Verify profile was created (this would require database access in a real scenario)
        Write-Host "ℹ️ Profile verification would check:" -ForegroundColor Cyan
        Write-Host "   - company_id is set (not null)" -ForegroundColor White
        Write-Host "   - department array contains: $($invitePayload | ConvertFrom-Json | Select-Object -ExpandProperty department)" -ForegroundColor White
    } else {
        Write-Host "⚠️ Response format unexpected" -ForegroundColor Yellow
    }
} catch {
    Write-Host "ERROR: invite-superintendent" -ForegroundColor Red
    if ($_.Exception.Response) {
        Write-Host "Status: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    }
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "2. Testing ensure-profile function..." -ForegroundColor Yellow
try {
    $ensureResponse = Invoke-RestMethod -Uri "https://dgffmitjlhvgwgesohmh.functions.supabase.co/ensure-profile" -Method POST -Headers @{
        "Authorization" = "Bearer $deptHeadToken"
        "Content-Type" = "application/json"
    } -Body $ensureProfilePayload
    
    Write-Host "SUCCESS: ensure-profile" -ForegroundColor Green
    Write-Host "Response: $($ensureResponse | ConvertTo-Json -Depth 3)" -ForegroundColor White
} catch {
    Write-Host "ERROR: ensure-profile" -ForegroundColor Red
    if ($_.Exception.Response) {
        Write-Host "Status: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    }
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "=== Test Complete ===" -ForegroundColor Green
Write-Host ""
Write-Host "Testing Tips:" -ForegroundColor Cyan
Write-Host "- Change the email in invitePayload to your email to receive the invitation" -ForegroundColor White
Write-Host "- The invitation will be sent to the email address you specify" -ForegroundColor White
Write-Host "- Check your email inbox (and spam folder) for the invitation" -ForegroundColor White
Write-Host "- Profile is now created immediately with proper company_id and department" -ForegroundColor Green
Write-Host "- Use upsert to handle any profile conflicts gracefully" -ForegroundColor Green
