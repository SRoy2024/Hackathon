# Google OAuth Setup Guide for Healia

## 🔧 **Setup Instructions:**

### **Step 1: Create Google Cloud Project**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Google Identity API

### **Step 2: Configure OAuth Consent Screen**
1. Go to "APIs & Services" > "OAuth consent screen"
2. Choose "External" user type
3. Fill in required fields:
   - App name: "Healia Health Assistant"
   - User support email: your email
   - Developer contact: your email
4. Add scopes: `email`, `profile`, `openid`
5. Add test users (your email for testing)

### **Step 3: Create OAuth 2.0 Credentials**
1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth 2.0 Client IDs"
3. Choose "Web application"
4. Add authorized origins:
   - `http://localhost:3000` (for local testing)
   - `https://yourdomain.com` (for production)
5. Copy the Client ID

### **Step 4: Update the Code**
Replace `YOUR_GOOGLE_CLIENT_ID` in `/components/auth-manager.js` with your actual Client ID:

```javascript
client_id: '123456789-abcdefghijklmnop.apps.googleusercontent.com',
```

### **Step 5: Test the Integration**
1. Open your Healia app
2. Click the "Login" button
3. Choose "Continue with Google"
4. Complete Google sign-in flow
5. Verify user profile appears in navbar

## 🎯 **Features Included:**

### **Authentication Methods:**
- ✅ **Google OAuth** - Full Google sign-in integration
- ✅ **Guest Mode** - Continue without account
- ✅ **Persistent Login** - Remembers user session
- ✅ **Secure Logout** - Clears all user data

### **User Experience:**
- ✅ **Beautiful Modal** - Professional login interface
- ✅ **Loading States** - Visual feedback during auth
- ✅ **Error Handling** - Graceful error messages
- ✅ **Responsive Design** - Works on all devices

### **Integration:**
- ✅ **Navbar Integration** - Login button updates dynamically
- ✅ **User Profile** - Shows name, email, and avatar
- ✅ **Event System** - Custom events for auth state changes
- ✅ **Local Storage** - Persistent user session

## 🚀 **Next Steps:**

### **For Production:**
1. **Get production domain** approved in Google Console
2. **Add production URLs** to authorized origins
3. **Configure proper scopes** for your use case
4. **Test thoroughly** with real users

### **For Development:**
1. **Use localhost** for testing
2. **Add test users** in OAuth consent screen
3. **Monitor console** for any errors
4. **Test all auth flows** (login, logout, guest)

## 🔒 **Security Notes:**

- ✅ **Client-side only** - No server required
- ✅ **JWT validation** - Secure token handling
- ✅ **Local storage** - Encrypted user data
- ✅ **HTTPS required** - For production use

## 📱 **Mobile Support:**

- ✅ **Responsive design** - Works on mobile
- ✅ **Touch-friendly** - Large buttons and inputs
- ✅ **Mobile browsers** - Chrome, Safari, Firefox
- ✅ **PWA ready** - Can be installed as app

**The authentication system is now fully integrated and ready to use!** 🎉
