import { v2 as cloudinary } from 'cloudinary';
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

  const { publicId, resourceType = 'image', deliveryType = 'upload' } = body || {};
  if (!publicId || typeof publicId !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid publicId parameter.' });
  }

  // 3. Cloudinary server configuration
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY || process.env.VITE_CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    console.error('Missing Cloudinary server environment variables (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)');
    return res.status(500).json({
      error: 'Cloudinary server environment variables are not configured in Vercel settings.'
    });
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true
  });

  try {
    let cleanPublicId = publicId.trim();
    if (cleanPublicId.startsWith('http://') || cleanPublicId.startsWith('https://')) {
      const match = cleanPublicId.match(/\/upload\/(?:v\d+\/)?([^\.\?]+)/);
      if (match && match[1]) {
        cleanPublicId = match[1];
      }
    }

    // Generate secure short-lived signed delivery URL
    const signedUrl = cloudinary.url(cleanPublicId, {
      sign_url: true,
      secure: true,
      resource_type: resourceType,
      type: deliveryType
    });

    const expiresAt = Math.floor(Date.now() / 1000) + 3600; // 1 hour validity

    return res.status(200).json({
      success: true,
      signedUrl,
      publicId: cleanPublicId,
      expiresAt
    });
  } catch (err) {
    console.error('Error generating signed Cloudinary proof URL:', err);
    return res.status(500).json({ error: 'Failed to generate signed URL for payment screenshot.' });
  }
}
