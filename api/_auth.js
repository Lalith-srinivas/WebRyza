// Server-side helper to verify Firebase Authentication ID tokens
// and enforce WebRyza Main Admin authorization.

const DEFAULT_FIREBASE_API_KEY = 'AIzaSyB0klqmY-B4RwyoPdMSmC2zILlrPD27bU8';

export async function verifyAdminAuth(req) {
  const authHeader = req.headers.authorization || req.headers.Authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return {
      success: false,
      status: 401,
      error: 'Unauthorized: Missing or invalid Authorization header.'
    };
  }

  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return {
      success: false,
      status: 401,
      error: 'Unauthorized: Empty token provided.'
    };
  }

  const apiKey = process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY || DEFAULT_FIREBASE_API_KEY;

  try {
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: token })
      }
    );

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      return {
        success: false,
        status: 401,
        error: errData.error?.message || 'Unauthorized: Token verification failed.'
      };
    }

    const data = await response.json();
    const user = data.users?.[0];

    if (!user || !user.email) {
      return {
        success: false,
        status: 403,
        error: 'Forbidden: Valid authenticated user account required.'
      };
    }

    const email = user.email.toLowerCase();

    // In WebRyza architecture, partner emails end with @partner.webryza.in
    // Main Administrators are staff accounts that do not end with @partner.webryza.in
    if (email.endsWith('@partner.webryza.in')) {
      return {
        success: false,
        status: 403,
        error: 'Forbidden: Partner accounts cannot upload, replace, or delete wedding videos.'
      };
    }

    // Optional admin email whitelist if set in environment
    if (process.env.ADMIN_ALLOWED_EMAILS) {
      const allowed = process.env.ADMIN_ALLOWED_EMAILS.toLowerCase().split(',').map(e => e.trim());
      if (!allowed.includes(email)) {
        return {
          success: false,
          status: 403,
          error: 'Forbidden: This account is not in the authorized admin list.'
        };
      }
    }

    return {
      success: true,
      user: {
        uid: user.localId,
        email: user.email,
        emailVerified: user.emailVerified
      }
    };
  } catch (err) {
    console.error('Server auth verification error:', err);
    return {
      success: false,
      status: 500,
      error: 'Internal authentication verification error.'
    };
  }
}
