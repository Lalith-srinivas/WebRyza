import crypto from 'crypto';
import { verifyAdminAuth } from '../_auth.js';

export default async function handler(req, res) {
  // CORS & Preflight handling
  const origin = req.headers.origin || '';
  const allowedOrigins = [
    'https://www.webryza.in',
    'https://webryza.in',
    'http://localhost:5173',
    'http://localhost:3000'
  ];

  if (allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Only POST is accepted.' });
  }

  // 1. Authorize main admin server-side
  const authResult = await verifyAdminAuth(req);
  if (!authResult.success) {
    return res.status(authResult.status).json({ error: authResult.error });
  }

  // 2. Validate request body
  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
  }

  const { weddingCardId } = body || {};
  if (!weddingCardId || typeof weddingCardId !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid weddingCardId parameter.' });
  }

  // 3. Check Cloudinary server credentials
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY || process.env.VITE_CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    console.error('Missing Cloudinary server environment variables (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)');
    return res.status(500).json({
      error: 'Cloudinary server environment variables are not configured in Vercel settings.'
    });
  }

  // 4. Build secure parameters to sign
  const timestamp = Math.floor(Date.now() / 1000);
  const cleanId = weddingCardId.replace(/[^a-zA-Z0-9_-]/g, '');
  const folder = 'weddings/videos';
  const publicId = `wedding_${cleanId}_${timestamp}`;

  // Parameters to sign in alphabetical order: folder, public_id, timestamp
  const paramsToSign = {
    folder,
    public_id: publicId,
    timestamp
  };

  const sortedKeys = Object.keys(paramsToSign).sort();
  const stringToSign = sortedKeys
    .map((k) => `${k}=${paramsToSign[k]}`)
    .join('&') + apiSecret;

  const signature = crypto.createHash('sha1').update(stringToSign).digest('hex');

  return res.status(200).json({
    signature,
    timestamp,
    apiKey,
    cloudName,
    folder,
    publicId
  });
}
