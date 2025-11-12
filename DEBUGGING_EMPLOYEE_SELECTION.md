# 🐛 Debugging Guide - Employee Selection Issue

## Quick Diagnosis

Follow these steps to identify where the employee selection is failing:

---

## Step 1: Check Browser Console

1. **Open DevTools:** Press `F12` or right-click → "Inspect"
2. **Go to Console tab**
3. **Refresh the page** (F5)
4. **Look for these logs:**

```
Fetching employees from /employees
Employees response: { data: [...] }
Loaded employees: [...]
```

**If you see these logs with employee data** → Employees loaded successfully ✓

**If you see errors** → API endpoint not responding ✗

---

## Step 2: Test the API Directly

### Open a new tab and visit:
```
http://localhost:5002/api/employees
```

**Expected Response:**
```json
{
  "data": [
    { "id": "emp_john", "name": "John Smith" },
    { "id": "emp_priya", "name": "Priya Patel" },
    { "id": "emp_rahul", "name": "Rahul Verma" }
  ]
}
```

**If you see this** → Backend API working ✓

**If you get 404 or error** → Backend issue (see Step 4)

---

## Step 3: Check Dropdown in Modal

1. **Navigate to Support Tickets page**
2. **Click "Assign" button** on any ticket
3. **Modal should appear** with:
   - Ticket subject
   - Dropdown saying "Select an employee..."
4. **Click on the dropdown**
5. **Check if employee names appear**

### In Browser Console, you should see:
```
Employee selected: emp_john
Rendering employee option: {id: "emp_john", name: "John Smith"}
...
```

**If dropdown is empty or disabled** → Employees not loaded

---

## Step 4: Verify Backend is Running

### Check if server is responding:

**Windows PowerShell:**
```powershell
curl http://localhost:5002/api/employees
```

**Or open in browser:**
```
http://localhost:5002/health
```

**Expected:** `{ "status": "ok" }`

**If connection refused** → Server not running:
```bash
cd crm-system/server
npm start
```

---

## Step 5: Check Network Tab

1. **Open DevTools (F12)**
2. **Go to Network tab**
3. **Click "Assign" button**
4. **Look for request to `/api/employees`**

**Expected Status:** 200 OK
**Expected Response:** JSON with employee data

**If you see 404 or no request** → Endpoint not registered

---

## Step 6: Verify Environment Setup

### Check if proxy is configured:

**File:** `crm-system/client/vite.config.js`

Should have:
```javascript
"/api": {
  target: "http://localhost:5002",
  changeOrigin: true
}
```

**If different** → Update to match your server port

---

## Common Issues & Solutions

### Issue 1: "Select an employee..." dropdown is empty
**Cause:** Employees array is empty  
**Solution:**
1. Check console for "Loaded employees:" log
2. If empty array, verify API endpoint returns data
3. Check if server is running on port 5002

### Issue 2: Dropdown shows "No employees available"
**Cause:** `employees` state is null or undefined  
**Solution:**
1. Verify fallback employees are working
2. Check if API error was caught
3. Look for error logs in console

### Issue 3: Can select employee but assignment doesn't work
**Cause:** handleAssignEmployee not executing  
**Solution:**
1. Check if "Assign" button click is registered in console
2. Verify `assigningEmployee` value is being set
3. Look for errors in console when clicking assign

### Issue 4: Dropdown shows employees but can't interact
**Cause:** Modal or z-index issue  
**Solution:**
1. Try clicking on different areas of dropdown
2. Check browser zoom (try 100%)
3. Check if overlay is blocking interaction

---

## Full Debugging Checklist

- [ ] Browser console shows "Loaded employees:" with data
- [ ] Direct API call `http://localhost:5002/api/employees` works
- [ ] Server running (check `npm start` in server folder)
- [ ] No CORS errors in console
- [ ] Dropdown appears when "Assign" clicked
- [ ] Employee names visible in dropdown
- [ ] Can click and select employee
- [ ] Console shows "Employee selected: emp_john" when clicking

---

## Quick Test: Use Fallback Employees

If backend isn't accessible, the code now falls back to hardcoded employees:

```javascript
const fallbackEmployees = [
  { id: 'emp_john', name: 'John Smith' },
  { id: 'emp_priya', name: 'Priya Patel' },
  { id: 'emp_rahul', name: 'Rahul Verma' }
]
```

**If this works** → Backend API issue  
**If this doesn't work** → Frontend component issue

---

## Expected Console Output (Successful)

```
Fetching employees from /employees
Employees response: {data: Array(3)}
Loaded employees: (3) [{…}, {…}, {…}]
[When clicking assign button]
Employee selected: emp_john
Rendering employee option: {id: "emp_john", name: "John Smith"}
Rendering employee option: {id: "emp_priya", name: "Priya Patel"}
Rendering employee option: {id: "emp_rahul", name: "Rahul Verma"}
[When clicking assign in modal]
handleAssignEmployee called
assigningTicket: {_id: "...", subject: "..."}
assigningEmployee: emp_john
employees list: (3) [{…}, {…}, {…}]
Found employee: {id: "emp_john", name: "John Smith"}
```

---

## If All Else Fails

1. **Restart everything:**
   ```bash
   # Stop server and client (Ctrl+C)
   # Kill any node processes
   Get-Process node | Stop-Process -Force
   
   # Restart server
   cd crm-system/server
   npm start
   
   # In new terminal, restart client
   cd crm-system/client
   npm run dev
   ```

2. **Check for errors:**
   - Look at server terminal for errors
   - Look at client terminal for errors
   - Check browser console

3. **Try in Incognito:**
   - Some cache issues can prevent updates
   - Try Ctrl+Shift+Delete to clear cache

---

## Contact Points

| Component | Port | URL |
|-----------|------|-----|
| Backend | 5002 | http://localhost:5002 |
| Frontend | 5173 | http://localhost:5173 |
| Health Check | 5002 | http://localhost:5002/health |
| Employees API | 5002 | http://localhost:5002/api/employees |

---

## Files to Check

1. **Backend:**
   - `server/src/controllers/employeesController.js` - Employees logic
   - `server/src/routes/employeeRoutes.js` - Route registration
   - `server/src/index.js` - Route middleware registration

2. **Frontend:**
   - `client/src/services/employees.js` - API service
   - `client/src/Pages/SupportTickets.jsx` - Component logic
   - `client/vite.config.js` - Proxy configuration

---

**Report back with the console logs you see and I'll help fix it!** 🚀
