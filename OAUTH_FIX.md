# Fix: Google OAuth "Access Blocked - App Not Verified" Error

## 🔴 Error 403: access_denied

**Error Message:**
"AssignMate has not completed the Google verification process. The app is currently being tested, and can only be accessed by developer-approved testers."

---

## ✅ Quick Fix - Add Test Users

### Step 1: Go to OAuth Consent Screen

1. **Open Google Cloud Console:**
   - https://console.cloud.google.com/apis/credentials/consent

2. **Select Your Project** (if not already selected)

3. **Click "OAuth consent screen"** in the left sidebar

### Step 2: Add Test Users

1. **Scroll down to "Test users" section**

2. **Click "+ ADD USERS" button**

3. **Add your email:**
   ```
   riteshnaidu14@gmail.com
   ```

4. **Click "SAVE" button at the bottom**

5. **Click "SAVE AND CONTINUE"** if prompted

### Step 3: Try Again

1. **Wait 30 seconds** for Google to update
2. **Close all browser tabs** with Google sign-in
3. **Open Incognito/Private window**
4. **Go to** http://localhost:5173
5. **Click "Sign in with Google Classroom"**
6. **Should work now!** ✅

---

## 📋 Alternative: Publish Your App (Optional)

If you want anyone to use your app (not just test users):

### Option A: Publish in Testing Mode (Recommended for Development)

1. Go to OAuth consent screen
2. Under "Publishing status", you'll see "Testing"
3. Add all users who need access to "Test users" section
4. **Limit:** 100 test users

### Option B: Publish to Production (For Public Use)

1. Go to OAuth consent screen
2. Click "PUBLISH APP" button
3. **Warning:** This requires Google verification (can take days/weeks)
4. **Not recommended** for hackathon/development

**For your hackathon, just use Testing mode with test users!**

---

## 🎯 Quick Checklist

- [ ] Go to https://console.cloud.google.com/apis/credentials/consent
- [ ] Click "OAuth consent screen"
- [ ] Scroll to "Test users"
- [ ] Click "+ ADD USERS"
- [ ] Add: `riteshnaidu14@gmail.com`
- [ ] Click "SAVE"
- [ ] Wait 30 seconds
- [ ] Try logging in again (use Incognito)

---

## 📸 What You Should See

**OAuth consent screen should show:**
- **Publishing status:** Testing
- **Test users:** riteshnaidu14@gmail.com (and any other emails you add)

---

## 💡 Pro Tip

You can add multiple test users (up to 100). Add all team members who need to test:

```
riteshnaidu14@gmail.com
teammate1@gmail.com
teammate2@gmail.com
```

---

## 🆘 Still Not Working?

If you still get the error after adding test users:

1. **Wait a full minute** after saving
2. **Clear browser cookies** completely
3. **Use Incognito/Private mode**
4. **Check spelling** of email address
5. **Verify** you're signing in with the same email you added

---

## ✅ Expected Flow After Fix

1. Click "Sign in with Google"
2. Google OAuth screen appears
3. Select your account (riteshnaidu14@gmail.com)
4. **"This app isn't verified" warning appears**
5. Click "Advanced" or "Continue to AssignMate (unsafe)"
6. Click "Continue"
7. Grant permissions
8. Redirect to your dashboard ✅

**Note:** The "unverified" warning is normal for testing mode!

---

**This is the final OAuth fix you need!** 🎉
