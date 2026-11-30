# Testing Playbook for Emergent Auth Integration

Emergent provides email authentication via Google OAuth.

## Important Variables
- redirect_url: Where user lands after auth - main app route. Dynamic via `window.location.origin`.
- session_id: Temporary token in URL fragment - use once then discard.
- session_token: Persistent auth token (7 days) - stored in httpOnly cookie and MongoDB user_sessions collection.

## Authentication Flow
1. Login Button in React app:
```javascript
// REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
const redirectUrl = window.location.origin + '/dashboard';
window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
```
2. User lands back at `{redirect_url}#session_id={session_id}`
3. Backend exchanges session_id via GET `https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data` with `X-Session-ID` header.
4. Backend stores session_token in `user_sessions` and sets cookie.

## Test User Setup for Automated Testing
Step 1: Create Test User & Session
mongosh --eval "
use('test_database');
var userId = 'test-user-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({
  user_id: userId,
  email: 'test.user.' + Date.now() + '@example.com',
  name: 'Test User',
  picture: 'https://via.placeholder.com/150',
  role: 'consumer',
  created_at: new Date()
});
db.user_sessions.insertOne({
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});
print('Session token: ' + sessionToken);
print('User ID: ' + userId);
"
