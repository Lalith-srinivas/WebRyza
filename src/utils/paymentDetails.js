/**
 * Centralized Payment Data Mapping Utility
 * 
 * Normalizes payment data across various customer-facing and historical schemas
 * without altering existing Firestore records.
 */

export function getPaymentDetails(order) {
  if (!order || typeof order !== 'object') {
    return {
      amount: 0,
      upiIdUsed: null,
      upiDisplayNameUsed: null,
      transactionReference: null,
      screenshotUrl: null,
      cloudinaryPublicId: null,
      screenshotUploadedAt: null,
      paymentSubmittedAt: null,
      paymentStatus: 'pending',
      paymentVerificationStatus: 'pending',
      hasPaymentProof: false
    };
  }

  const p = (order.payment && typeof order.payment === 'object') ? order.payment : {};
  const proof = (p.paymentProof && typeof p.paymentProof === 'object')
    ? p.paymentProof
    : ((order.paymentProof && typeof order.paymentProof === 'object') ? order.paymentProof : {});

  // 1. Payment Amount
  const rawAmount = p.amount ?? order.paymentAmount ?? order.amountCharged ?? order.amountReceivedByWebryza;
  const amount = Number(rawAmount) || 0;

  // 2. WebRyza UPI ID Snapshot used for this order
  const rawUpiId = p.upiIdUsed || p.upiId || order.upiIdUsed || order.paymentUpiId || order.upiId;
  const upiIdUsed = (typeof rawUpiId === 'string' && rawUpiId.trim()) ? rawUpiId.trim() : null;

  // 3. WebRyza UPI Display Name Snapshot used
  const rawDisplayName = p.upiDisplayNameUsed || p.upiDisplayName || order.upiDisplayNameUsed || order.upiDisplayName;
  const upiDisplayNameUsed = (typeof rawDisplayName === 'string' && rawDisplayName.trim()) ? rawDisplayName.trim() : null;

  // 4. Customer Transaction Reference / UTR Number
  const rawRef = p.transactionReference ??
                 p.utrNumber ??
                 p.utr ??
                 p.transactionRef ??
                 p.transactionId ??
                 p.refNumber ??
                 p.reference ??
                 order.transactionReference ??
                 order.transactionRef ??
                 order.utrNumber ??
                 order.utr ??
                 order.transactionId ??
                 order.refNumber;

  let transactionReference = null;
  if (typeof rawRef === 'string' && rawRef.trim()) {
    transactionReference = rawRef.trim();
  } else if (typeof rawRef === 'number') {
    transactionReference = String(rawRef);
  }

  // 5. Cloudinary Screenshot Public ID
  let rawPublicId = proof.cloudinaryPublicId ||
                    proof.publicId ||
                    proof.public_id ||
                    p.cloudinaryPublicId ||
                    p.screenshotPublicId ||
                    p.publicId ||
                    order.paymentScreenshotPublicId ||
                    order.screenshotPublicId ||
                    order.cloudinaryPublicId;

  // 6. Cloudinary Screenshot Direct URL
  let rawUrl = proof.url ||
               proof.secureUrl ||
               proof.secure_url ||
               p.url ||
               p.secureUrl ||
               p.screenshotUrl ||
               p.paymentProofUrl ||
               order.paymentProofUrl ||
               order.screenshotUrl ||
               order.paymentScreenshotUrl;

  // If public ID is not explicitly provided, extract from Cloudinary URL if possible
  if (!rawPublicId && typeof rawUrl === 'string' && rawUrl.includes('/upload/')) {
    try {
      const match = rawUrl.match(/\/upload\/(?:v\d+\/)?([^\.\?]+)/);
      if (match && match[1]) {
        rawPublicId = match[1];
      }
    } catch {
      // ignore regex parsing error
    }
  }

  const cloudinaryPublicId = (typeof rawPublicId === 'string' && rawPublicId.trim()) ? rawPublicId.trim() : null;
  const screenshotUrl = (typeof rawUrl === 'string' && rawUrl.trim()) ? rawUrl.trim() : null;

  // 7. Screenshot Uploaded & Payment Submitted Timestamps
  const screenshotUploadedAt = proof.uploadedAt || p.submittedAt || p.uploadedAt || order.paymentSubmittedAt || order.createdAt || null;
  const paymentSubmittedAt = p.submittedAt || order.paymentSubmittedAt || p.createdAt || order.createdAt || null;

  // 8. Payment Status & Verification Status
  let verificationStatus = 'pending';
  if (order.paymentVerificationStatus) {
    verificationStatus = String(order.paymentVerificationStatus).toLowerCase();
  } else if (typeof p.status === 'string') {
    const s = p.status.toLowerCase();
    if (s.includes('verified')) verificationStatus = 'verified';
    else if (s.includes('reject')) verificationStatus = 'rejected';
    else if (s.includes('pending')) verificationStatus = 'pending';
  } else if (order.paymentStatus === 'paid') {
    verificationStatus = 'verified';
  }

  const paymentStatus = order.paymentStatus || p.status || 'pending';
  const hasPaymentProof = Boolean(cloudinaryPublicId || screenshotUrl);

  return {
    amount,
    upiIdUsed,
    upiDisplayNameUsed,
    transactionReference,
    screenshotUrl,
    cloudinaryPublicId,
    screenshotUploadedAt,
    paymentSubmittedAt,
    paymentStatus,
    verificationStatus,
    paymentVerificationStatus: verificationStatus,
    hasPaymentProof
  };
}
