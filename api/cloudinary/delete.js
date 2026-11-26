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

  const { publicId } = body || {};
  if (!publicId || typeof publicId !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid publicId parameter.' });
  }

  // Security guard: Ensure asset is within weddings folder
  if (!publicId.startsWith('weddings/') && !publicId.startsWith('wedding_')) {
    return res.status(400).json({ error: 'Invalid asset target. Can only delete wedding media.' });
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

  // 4. Generate deletion signature
  const timestamp = Math.floor(Date.now() / 1000);
  const stringToSign = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(stringToSign).digest('hex');

  // 5. Call Cloudinary Destroy API
  try {
    const formData = new URLSearchParams();
    formData.append('public_id', publicId);
    formData.append('timestamp', String(timestamp));
    formData.append('api_key', apiKey);
    formData.append('signature', signature);

    const cldResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/video/destroy`,
      {
        method: 'POST',
        body: formData
      }
    );

    const data = await cldResponse.json().catch(() => ({}));

    if (!cldResponse.ok) {
      console.warn('Cloudinary delete warning:', data);
      return res.status(cldResponse.status).json({
        error: data.error?.message || 'Failed to destroy video asset in Cloudinary.'
      });
    }

    return res.status(200).json({
      success: true,
      result: data.result || 'ok'
    });
  } catch (err) {
    console.error('Error destroying Cloudinary asset:', err);
    return res.status(500).json({
      error: 'Internal error communicating with Cloudinary asset destruction service.'
    });
  }
}
