# Testing Playbook for Emergent Auth Integration

Emergent provides email authentication via Google OAuth.

## Important Variables
- redirect_url: Where user lands after auth - main app route. Dynamic via `window.location.origin`.
- session_id: Temporary token in URL fragment - use once then discard.
- session_token: Persistent auth token (7 days) - stored in httpOnly cookie and MongoDB user_sessions collection.

## Authentication Flow
1. Login/Register in React app:
User clicks Google Sign-In button (`Sign up as Farmer with Google` or `Continue with Google SSO`).
This opens the native Google Sign-In interface where the user can pick or enter their Google account (or use Google Identity Services).
2. The client calls `/api/auth/social-login` with `{ provider: 'google', email, name, role }`.
3. Backend creates or updates user session in MongoDB (`user_sessions` and `users`), sets HTTP-only cookies, and returns JWT access token + user object.
4. Client context establishes session immediately with `setSession` and redirects to `/farmer/dashboard` or `/marketplace`.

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
