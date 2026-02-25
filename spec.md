# Specification

## Summary
**Goal:** Fix the login credential validation so that it uses strict string equality with no transformations, eliminating the false mismatch errors preventing users from logging in.

**Planned changes:**
- Rewrite `frontend/src/providers/AuthProvider.tsx` to compare submitted username/password using strict equality (`===`) against hardcoded credentials (`admin`/`admin123` and `staff`/`staff123`), removing any `toLowerCase`, `trim`, `encodeURIComponent`, hash, or other mutations before comparison.
- On a valid match, immediately set the authenticated session state (persisted to `sessionStorage`) and navigate to the attendance page; on an invalid match, display `'Invalid username or password'`.
- Rewrite `frontend/src/hooks/useAuth.ts` so `validateCredentials(username, password)` uses only strict equality with no transformations, returning the appropriate role/username object or `null`, and ensure the `login` function correctly propagates the result to auth context.

**User-visible outcome:** Users can log in with `admin`/`admin123` or `staff`/`staff123` without seeing a false error, and are redirected to the attendance page upon successful login.
