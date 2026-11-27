/**
 * Wedding Cards Commission & Financial Calculation Utility
 * 
 * Business Rules:
 * - Minimum customer charge: ₹1,500
 * - If amount charged < ₹2,000: WebRyza Share = ₹1,000
 * - If amount charged >= ₹2,000: WebRyza Share = ₹1,500
 * - Partner Commission = Amount Charged - WebRyza Share
 * - Amount Due to WebRyza = max(0, WebRyza Share - Amount Received by WebRyza)
 * - Payment Status:
 *     - received === 0: 'pending'
 *     - received > 0 && received < WebRyza Share: 'partial'
 *     - received >= WebRyza Share: 'paid'
 */

export const MINIMUM_CHARGE = 1500;
export const COMMISSION_TIER_THRESHOLD = 2000;
export const TIER_1_WEBRYZA_SHARE = 1000; // Under ₹2,000
export const TIER_2_WEBRYZA_SHARE = 1500; // ₹2,000 and above
export const FIXED_PARTNER_COMMISSION = 500; // Fixed partner commission for verified orders

export { getPaymentDetails } from './paymentDetails';

/**
 * Calculates fixed ₹500 partner commission and WebRyza revenue for verified orders.
 * 
 * Rules:
 * - Partner receives fixed ₹500 per verified order if associated with a partner.
 * - WebRyza receives customerPaymentAmount - ₹500.
 * - If no partner: Partner = ₹0, WebRyza = full payment amount.
 * - Minimum payment amount must be at least ₹500 to qualify. No negative revenue.
 * 
 * @param {number|string} paymentAmount - Actual customer payment amount
 * @param {boolean} hasPartner - Whether an associated partner exists
 * @returns {object} { partnerCommission, webryzaRevenue, isEligible }
 */
export function calculateFixedPartnerCommission(paymentAmount, hasPartner = false) {
  const amount = Math.max(0, Number(paymentAmount) || 0);

  if (!hasPartner || amount < FIXED_PARTNER_COMMISSION) {
    return {
      partnerCommission: 0,
      webryzaRevenue: amount,
      isEligible: false
    };
  }

  const partnerCommission = FIXED_PARTNER_COMMISSION;
  const webryzaRevenue = Math.max(0, amount - partnerCommission);

  return {
    partnerCommission,
    webryzaRevenue,
    isEligible: true
  };
}

/**
 * Resolves the commission breakdown for any wedding order, preserving historical
 * records without silent recalculations, and respecting the verified commission snapshot.
 * 
 * @param {object} order - Wedding order record
 * @returns {object} { partnerCommission, webryzaRevenue, status, calculatedAt }
 */
export function getOrderCommission(order) {
  if (!order) {
    return { partnerCommission: 0, webryzaRevenue: 0, status: 'Unpaid' };
  }

  // 1. Check for explicit commission object stored during verification
  if (order.commission && typeof order.commission.partnerCommission === 'number') {
    return {
      partnerCommission: order.commission.partnerCommission,
      webryzaRevenue: order.commission.webryzaRevenue ?? Math.max(0, (Number(order.amountCharged) || 0) - order.commission.partnerCommission),
      status: order.commission.status || (order.paymentVerificationStatus === 'verified' ? 'Verified' : 'Unpaid'),
      calculatedAt: order.commission.calculatedAt
    };
  }

  // 2. Check for historical recorded commission
  if (typeof order.partnerCommission === 'number' && typeof order.webryzaShare === 'number') {
    return {
      partnerCommission: order.partnerCommission,
      webryzaRevenue: order.webryzaShare,
      status: order.paymentVerificationStatus === 'verified' ? 'Verified' : 'Unpaid'
    };
  }

  // 3. For newly verified records without recorded commission snapshot
  const hasPartner = Boolean(order.partnerId && order.partnerId !== 'direct');
  const amount = Number(order.amountCharged) || Number(order.amountReceivedByWebryza) || 0;

  if (order.paymentVerificationStatus === 'verified' || order.paymentStatus === 'paid') {
    const fixed = calculateFixedPartnerCommission(amount, hasPartner);
    return {
      partnerCommission: fixed.partnerCommission,
      webryzaRevenue: fixed.webryzaRevenue,
      status: 'Verified'
    };
  }

  return {
    partnerCommission: 0,
    webryzaRevenue: 0,
    status: 'Unpaid'
  };
}

/**
 * Calculates WebRyza share, partner commission, pending amount, and payment status.
 * 
 * @param {number|string} amountCharged - Customer price charged
 * @param {number|string} amountReceived - Total payments received so far
 * @returns {object} Calculated financial details
 */
export function calculateCommission(amountCharged, amountReceived = 0) {
  const charged = Number(amountCharged) || 0;
  const received = Math.max(0, Number(amountReceived) || 0);

  if (charged < MINIMUM_CHARGE) {
    return {
      isValid: false,
      error: `Minimum customer charge must be at least ₹${MINIMUM_CHARGE.toLocaleString('en-IN')}`,
      amountCharged: charged,
      webryzaShare: 0,
      partnerCommission: 0,
      amountReceivedByWebryza: received,
      amountDueToWebryza: 0,
      paymentStatus: 'pending'
    };
  }

  const webryzaShare = charged < COMMISSION_TIER_THRESHOLD 
    ? TIER_1_WEBRYZA_SHARE 
    : TIER_2_WEBRYZA_SHARE;

  const partnerCommission = Math.max(0, charged - webryzaShare);
  const amountDueToWebryza = Math.max(0, webryzaShare - received);

  let paymentStatus = 'pending';
  if (received >= webryzaShare) {
    paymentStatus = 'paid';
  } else if (received > 0) {
    paymentStatus = 'partial';
  }

  return {
    isValid: true,
    amountCharged: charged,
    webryzaShare,
    partnerCommission,
    amountReceivedByWebryza: received,
    amountDueToWebryza,
    paymentStatus
  };
}

/**
 * Formats a currency amount into Indian Rupee string (e.g. ₹1,500)
 */
export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN')}`;
}

/**
 * Formats Firestore timestamp or ISO date to display string
 */
export function formatWeddingDate(timestamp, includeTime = false) {
  if (!timestamp) return '-';
  try {
    const date = typeof timestamp?.toDate === 'function' 
      ? timestamp.toDate() 
      : (timestamp instanceof Date ? timestamp : new Date(timestamp));
    
    if (isNaN(date.getTime())) return '-';

    const options = {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    };
    if (includeTime) {
      options.hour = '2-digit';
      options.minute = '2-digit';
    }
    return date.toLocaleDateString('en-IN', options);
  } catch {
    return '-';
  }
}

/**
 * Formats timestamp to YYYY-MM-DD for date inputs
 */
export function formatDateForInput(timestamp) {
  if (!timestamp) return '';
  try {
    const date = typeof timestamp?.toDate === 'function' 
      ? timestamp.toDate() 
      : (timestamp instanceof Date ? timestamp : new Date(timestamp));
    
    if (isNaN(date.getTime())) return '';
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  } catch {
    return '';
  }
}
