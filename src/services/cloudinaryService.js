import { auth } from '../firebase.js';

export const MAX_VIDEO_SIZE_MB = 100;
export const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024;

/**
 * Validates selected file for wedding video upload
 */
export function validateVideoFile(file) {
  if (!file) {
    return { valid: false, error: 'No video file selected.' };
  }

  const isMp4Mime = file.type === 'video/mp4';
  const isMp4Ext = file.name && file.name.toLowerCase().endsWith('.mp4');

  if (!isMp4Mime && !isMp4Ext) {
    return {
      valid: false,
      error: 'Invalid file format. Only MP4 videos are supported.'
    };
  }

  if (file.size > MAX_VIDEO_SIZE_BYTES) {
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File is too large (${sizeInMB} MB). Maximum allowed size is ${MAX_VIDEO_SIZE_MB} MB.`
    };
  }

  return { valid: true };
}

/**
 * Uploads an MP4 video to Cloudinary using secure signed upload
 *
 * @param {Object} params
 * @param {File} params.file - The video file object
 * @param {string} params.weddingCardId - The Firestore wedding card document ID
 * @param {Function} [params.onProgress] - Callback function receiving progress percentage (0-100)
 * @returns {Promise<{ secureUrl: string, publicId: string, bytes: number, duration: number }>}
 */
export async function uploadWeddingVideo({ file, weddingCardId, onProgress }) {
  const validation = validateVideoFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  if (!auth.currentUser) {
    throw new Error('You must be logged in as an administrator to upload videos.');
  }

  // 1. Get Firebase ID token for server-side verification
  const idToken = await auth.currentUser.getIdToken(true);

  // 2. Request upload signature from server-side Vercel endpoint
  const signResponse = await fetch('/api/cloudinary/sign', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${idToken}`
    },
    body: JSON.stringify({ weddingCardId })
  });

  const signData = await signResponse.json().catch(() => ({}));

  if (!signResponse.ok) {
    throw new Error(signData.error || 'Failed to acquire upload authorization from server.');
  }

  const { signature, timestamp, apiKey, cloudName, folder, publicId } = signData;

  // 3. Build multipart form data for Cloudinary
  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('signature', signature);
  formData.append('folder', folder);
  formData.append('public_id', publicId);

  // 4. Perform upload with XMLHttpRequest to track live upload progress
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`;

    xhr.open('POST', uploadUrl);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.min(100, Math.round((event.loaded / event.total) * 100));
          onProgress(percent);
        }
      };
    }

    xhr.onload = () => {
      try {
        const response = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({
            secureUrl: response.secure_url,
            publicId: response.public_id,
            bytes: response.bytes,
            duration: response.duration,
            format: response.format
          });
        } else {
          reject(new Error(response.error?.message || `Upload failed with HTTP ${xhr.status}`));
        }
      } catch (err) {
        reject(new Error(`Failed to parse Cloudinary response: ${err.message}`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error occurred while uploading to Cloudinary.'));
    };

    xhr.send(formData);
  });
}

/**
 * Safely removes a video asset from Cloudinary via authorized server-side endpoint
 *
 * @param {string} publicId - The Cloudinary public ID
 * @returns {Promise<boolean>}
 */
export async function deleteCloudinaryVideo(publicId) {
  if (!publicId) return true;

  if (!auth.currentUser) {
    throw new Error('You must be logged in as an administrator to remove videos.');
  }

  const idToken = await auth.currentUser.getIdToken(true);

  const response = await fetch('/api/cloudinary/delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${idToken}`
    },
    body: JSON.stringify({ publicId })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.warn('Cloudinary delete server returned error:', data);
    // Don't completely crash if already deleted in Cloudinary
    return false;
  }

  return true;
}
