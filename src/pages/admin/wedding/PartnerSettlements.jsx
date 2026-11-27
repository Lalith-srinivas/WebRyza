import React, { useState, useEffect } from 'react';
import { 
  HandCoins, 
  Search, 
  Filter, 
  Receipt, 
  PlusCircle, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Building2, 
  ArrowUpRight, 
  Wallet, 
  X,
  CreditCard,
  FileText
} from 'lucide-react';
import { 
  fetchAllPartners, 
  fetchAllWeddingCards, 
  subscribeToPartnerSettlements, 
  recordPartnerSettlement 
} from '../../../services/weddingService';
import { useAuth } from '../../../context/AuthContext';
import { formatCurrency, formatWeddingDate, FIXED_PARTNER_COMMISSION } from '../../../utils/weddingCommission';
import { getPaymentDetails } from '../../../utils/paymentDetails';

export default function PartnerSettlements() {
  const { currentUser } = useAuth();
  const [partners, setPartners] = useState([]);
  const [cards, setCards] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('partners'); // 'partners' | 'history'

  // Payout Modal State
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paymentReference, setPaymentReference] = useState('');
  const [notes, setNotes] = useState('');
  const [submittingPayout, setSubmittingPayout] = useState(false);
  const [modalError, setModalError] = useState('');
  const [modalSuccess, setModalSuccess] = useState('');

  // Initial load
  useEffect(() => {
    let unsubscribeSettlements = () => {};

    const loadData = async () => {
      setLoading(true);
      try {
        const [allPartners, allCards] = await Promise.all([
          fetchAllPartners(),
          fetchAllWeddingCards()
        ]);
        setPartners(allPartners);
        setCards(allCards);

        unsubscribeSettlements = subscribeToPartnerSettlements((records) => {
          setSettlements(records);
        });
      } catch (err) {
        console.error('Error loading partner settlements data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    return () => unsubscribeSettlements();
  }, []);

  // Compute metrics per partner
  const partnerSettlementMetrics = partners.map(partner => {
    // Verified orders for this partner
    const partnerCards = cards.filter(c => c.partnerId === partner.id);
    const verifiedCards = partnerCards.filter(c => getPaymentDetails(c).verificationStatus === 'verified');
    
    // Total earned commission from verified orders
    const totalEarnedCommission = verifiedCards.reduce((acc, card) => {
      const comm = card.commission?.partnerCommission ?? FIXED_PARTNER_COMMISSION;
      return acc + (Number(comm) || 0);
    }, 0);

    // Total settlements paid out to this partner
    const partnerSettlements = settlements.filter(s => s.partnerId === partner.id);
    const totalAlreadyPaid = partnerSettlements.reduce((acc, s) => acc + (Number(s.amount) || 0), 0);

    const remainingPayable = Math.max(0, totalEarnedCommission - totalAlreadyPaid);

    return {
      partner,
      totalOrders: partnerCards.length,
      verifiedOrdersCount: verifiedCards.length,
      totalEarnedCommission,
      totalAlreadyPaid,
      remainingPayable,
      settlementCount: partnerSettlements.length
    };
  });

  // Global aggregates
  const totalVerifiedOrders = partnerSettlementMetrics.reduce((sum, p) => sum + p.verifiedOrdersCount, 0);
  const totalEarnedAcrossPartners = partnerSettlementMetrics.reduce((sum, p) => sum + p.totalEarnedCommission, 0);
  const totalPaidAcrossPartners = settlements.reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
  const totalOutstandingBalance = Math.max(0, totalEarnedAcrossPartners - totalPaidAcrossPartners);

  // Filtered partners
  const filteredMetrics = partnerSettlementMetrics.filter(item => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;
    const shop = (item.partner.shopName || '').toLowerCase();
    const owner = (item.partner.ownerName || '').toLowerCase();
    const code = (item.partner.partnerCode || '').toLowerCase();
    const phone = (item.partner.phone || '').toLowerCase();
    return shop.includes(q) || owner.includes(q) || code.includes(q) || phone.includes(q);
  });

  // Filtered settlement history
  const filteredSettlements = settlements.filter(s => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;
    const name = (s.partnerName || '').toLowerCase();
    const ref = (s.paymentReference || '').toLowerCase();
    const method = (s.paymentMethod || '').toLowerCase();
    return name.includes(q) || ref.includes(q) || method.includes(q);
  });

  const openPayoutModal = (partnerItem) => {
    setSelectedPartner(partnerItem);
    setPayoutAmount(partnerItem.remainingPayable > 0 ? String(partnerItem.remainingPayable) : '');
    setPaymentMethod('UPI');
    setPaymentReference('');
    setNotes('');
    setModalError('');
    setModalSuccess('');
    setShowPayoutModal(true);
  };

  const handlePayoutSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');

    if (!selectedPartner) return;

    const amount = Number(payoutAmount);
    if (!amount || amount <= 0) {
      setModalError('Please enter a valid payout amount greater than ₹0.');
      return;
    }

    if (amount > selectedPartner.remainingPayable) {
      setModalError(`Cannot payout ₹${amount.toLocaleString('en-IN')}. Outstanding payable is only ${formatCurrency(selectedPartner.remainingPayable)}.`);
      return;
    }

    setSubmittingPayout(true);
    try {
      await recordPartnerSettlement({
        partnerId: selectedPartner.partner.id,
        partnerName: selectedPartner.partner.shopName || selectedPartner.partner.ownerName || 'Partner',
        amount,
        paymentMethod,
        paymentReference,
        notes,
        adminUid: currentUser?.email || currentUser?.uid || 'admin'
      });

      setModalSuccess(`Successfully recorded payout of ${formatCurrency(amount)} to ${selectedPartner.partner.shopName}!`);
      setTimeout(() => {
        setShowPayoutModal(false);
      }, 1200);
    } catch (err) {
      console.error('Failed to record payout:', err);
      setModalError(err.message || 'Failed to record payout.');
    } finally {
      setSubmittingPayout(false);
    }
  };

  return (
    <div className="partner-settlements-page animate-fade-in">
      {/* Top Banner */}
      <div className="settings-header-banner glass-card" style={{ padding: '1.5rem', borderRadius: '16px', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.6rem', margin: 0 }}>
            <HandCoins size={24} style={{ color: 'var(--accent-neon)' }} />
            Partner Commission Settlements
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: '0.4rem 0 0', fontSize: '0.9rem' }}>
            Manage manual payouts, commission tracking, and settlement history under the fixed ₹500 partner model.
          </p>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="wedding-stats-grid" style={{ marginBottom: '2rem' }}>
        <div className="wedding-stat-card glass-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(57, 255, 20, 0.1)', color: 'var(--accent-neon)' }}>
            <CheckCircle2 size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Verified Partner Orders</span>
            <h3 className="stat-value">{totalVerifiedOrders}</h3>
            <span className="stat-subtext" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Fixed ₹500 / order</span>
          </div>
        </div>

        <div className="wedding-stat-card glass-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(0, 200, 255, 0.1)', color: '#00c8ff' }}>
            <Wallet size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Earned Commission</span>
            <h3 className="stat-value">{formatCurrency(totalEarnedAcrossPartners)}</h3>
            <span className="stat-subtext" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>From verified orders</span>
          </div>
        </div>

        <div className="wedding-stat-card glass-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(50, 215, 75, 0.1)', color: '#32d74b' }}>
            <Receipt size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Paid Out</span>
            <h3 className="stat-value">{formatCurrency(totalPaidAcrossPartners)}</h3>
            <span className="stat-subtext" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{settlements.length} manual payouts</span>
          </div>
        </div>

        <div className="wedding-stat-card glass-card">
          <div className="stat-icon-wrapper" style={{ background: totalOutstandingBalance > 0 ? 'rgba(255, 179, 0, 0.1)' : 'rgba(255, 255, 255, 0.05)', color: totalOutstandingBalance > 0 ? '#ffb300' : 'var(--text-secondary)' }}>
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Outstanding Payable</span>
            <h3 className="stat-value" style={{ color: totalOutstandingBalance > 0 ? '#ffb300' : 'inherit' }}>
              {formatCurrency(totalOutstandingBalance)}
            </h3>
            <span className="stat-subtext" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Pending payout</span>
          </div>
        </div>
      </div>

      {/* Tabs & Search Row */}
      <div className="table-controls glass-card" style={{ padding: '1rem 1.5rem', borderRadius: '16px', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setActiveTab('partners')}
            className={`admin-btn ${activeTab === 'partners' ? 'primary' : 'secondary'}`}
            style={{ padding: '0.6rem 1.25rem', borderRadius: '10px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Building2 size={16} />
            Partner Commission Ledger ({partners.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`admin-btn ${activeTab === 'history' ? 'primary' : 'secondary'}`}
            style={{ padding: '0.6rem 1.25rem', borderRadius: '10px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Receipt size={16} />
            Payout History ({settlements.length})
          </button>
        </div>

        <div className="search-box" style={{ minWidth: '280px', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={activeTab === 'partners' ? "Search partner name, code, phone..." : "Search settlements by partner, UTR..."}
            style={{
              width: '100%',
              padding: '0.65rem 1rem 0.65rem 2.5rem',
              borderRadius: '10px',
              border: '1px solid var(--border-color)',
              background: 'rgba(255, 255, 255, 0.05)',
              color: 'var(--text-primary)',
              outline: 'none',
              fontSize: '0.9rem'
            }}
          />
        </div>
      </div>

      {/* TAB 1: Partners Ledger */}
      {activeTab === 'partners' && (
        <div className="glass-card" style={{ borderRadius: '16px', overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="wedding-table">
              <thead>
                <tr>
                  <th>Partner</th>
                  <th>Contact</th>
                  <th>Verified Orders</th>
                  <th>Total Earned</th>
                  <th>Amount Paid</th>
                  <th>Remaining Balance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                      Loading partner settlement ledger...
                    </td>
                  </tr>
                ) : filteredMetrics.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                      No partner records found.
                    </td>
                  </tr>
                ) : (
                  filteredMetrics.map((item) => (
                    <tr key={item.partner.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {item.partner.shopName || 'Unnamed Shop'}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          Code: <code>{item.partner.partnerCode || item.partner.id}</code>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.88rem' }}>{item.partner.ownerName || '-'}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.partner.phone || '-'}</div>
                      </td>
                      <td>
                        <span className="badge badge-confirmed" style={{ fontSize: '0.85rem' }}>
                          {item.verifiedOrdersCount} verified
                        </span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginLeft: '0.4rem' }}>
                          ({item.totalOrders} total)
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: '#00c8ff' }}>
                        {formatCurrency(item.totalEarnedCommission)}
                      </td>
                      <td style={{ color: '#32d74b' }}>
                        {formatCurrency(item.totalAlreadyPaid)}
                      </td>
                      <td>
                        <span 
                          style={{ 
                            fontWeight: 700, 
                            fontSize: '0.95rem',
                            color: item.remainingPayable > 0 ? '#ffb300' : 'var(--text-secondary)' 
                          }}
                        >
                          {formatCurrency(item.remainingPayable)}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => openPayoutModal(item)}
                          disabled={item.remainingPayable <= 0}
                          className="admin-btn primary"
                          style={{
                            padding: '0.45rem 0.9rem',
                            borderRadius: '8px',
                            fontSize: '0.82rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            opacity: item.remainingPayable <= 0 ? 0.45 : 1,
                            cursor: item.remainingPayable <= 0 ? 'not-allowed' : 'pointer'
                          }}
                        >
                          <PlusCircle size={14} />
                          Record Payout
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Settlement History */}
      {activeTab === 'history' && (
        <div className="glass-card" style={{ borderRadius: '16px', overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="wedding-table">
              <thead>
                <tr>
                  <th>Settled Date</th>
                  <th>Partner</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Reference / UTR</th>
                  <th>Notes</th>
                  <th>Settled By</th>
                </tr>
              </thead>
              <tbody>
                {filteredSettlements.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                      No manual payouts recorded yet.
                    </td>
                  </tr>
                ) : (
                  filteredSettlements.map((s) => (
                    <tr key={s.id}>
                      <td style={{ fontSize: '0.85rem' }}>
                        {formatWeddingDate(s.settledAt, true)}
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {s.partnerName || 'Partner'}
                      </td>
                      <td style={{ fontWeight: 700, color: '#32d74b' }}>
                        {formatCurrency(s.amount)}
                      </td>
                      <td>
                        <span className="badge badge-partial" style={{ textTransform: 'uppercase', fontSize: '0.78rem' }}>
                          {s.paymentMethod || 'UPI'}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                        {s.paymentReference || '-'}
                      </td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {s.notes || '-'}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {s.settledBy || 'admin'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Record Payout Modal */}
      {showPayoutModal && selectedPartner && (
        <div className="wedding-modal-backdrop" onClick={() => !submittingPayout && setShowPayoutModal(false)}>
          <div 
            className="wedding-modal-content glass-card animate-scale-up" 
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '520px', width: '92%', padding: '2rem', borderRadius: '18px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <HandCoins size={22} style={{ color: 'var(--accent-neon)' }} />
                Record Partner Payout
              </h3>
              <button 
                type="button" 
                onClick={() => setShowPayoutModal(false)}
                disabled={submittingPayout}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Partner Info Summary */}
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', borderRadius: '12px', padding: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Partner:</span>
                <span style={{ fontWeight: 600 }}>{selectedPartner.partner.shopName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Total Earned Commission:</span>
                <span style={{ color: '#00c8ff', fontWeight: 600 }}>{formatCurrency(selectedPartner.totalEarnedCommission)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Already Paid:</span>
                <span style={{ color: '#32d74b', fontWeight: 600 }}>{formatCurrency(selectedPartner.totalAlreadyPaid)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>Maximum Payable Balance:</span>
                <span style={{ color: '#ffb300', fontWeight: 700, fontSize: '1rem' }}>{formatCurrency(selectedPartner.remainingPayable)}</span>
              </div>
            </div>

            {modalError && (
              <div style={{ padding: '0.75rem 1rem', borderRadius: '10px', background: 'rgba(255, 59, 48, 0.15)', color: '#ff4d4f', marginBottom: '1rem', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={16} />
                {modalError}
              </div>
            )}

            {modalSuccess && (
              <div style={{ padding: '0.75rem 1rem', borderRadius: '10px', background: 'rgba(57, 255, 20, 0.15)', color: 'var(--accent-neon)', marginBottom: '1rem', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={16} />
                {modalSuccess}
              </div>
            )}

            <form onSubmit={handlePayoutSubmit}>
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Payout Amount (₹) <span style={{ color: '#ff4d4f' }}>*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedPartner.remainingPayable}
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(e.target.value)}
                  placeholder={`Max ${selectedPartner.remainingPayable}`}
                  required
                  disabled={submittingPayout}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color)',
                    background: 'rgba(255, 255, 255, 0.05)',
                    color: 'var(--text-primary)',
                    fontSize: '1rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  disabled={submittingPayout}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color)',
                    background: '#1a1a1a',
                    color: 'var(--text-primary)',
                    fontSize: '0.95rem',
                    outline: 'none'
                  }}
                >
                  <option value="UPI">UPI Transfer (GPay / PhonePe / Paytm)</option>
                  <option value="Bank Transfer">Bank Transfer (IMPS / NEFT)</option>
                  <option value="Cash">Cash Handover</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Transaction Reference / UTR
                </label>
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="e.g. UPI Ref / UTR / Receipt No."
                  disabled={submittingPayout}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color)',
                    background: 'rgba(255, 255, 255, 0.05)',
                    color: 'var(--text-primary)',
                    fontSize: '0.95rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Monthly payout clearance"
                  disabled={submittingPayout}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color)',
                    background: 'rgba(255, 255, 255, 0.05)',
                    color: 'var(--text-primary)',
                    fontSize: '0.95rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setShowPayoutModal(false)}
                  disabled={submittingPayout}
                  className="admin-btn secondary"
                  style={{ padding: '0.75rem 1.25rem', borderRadius: '10px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPayout}
                  className="admin-btn primary"
                  style={{ padding: '0.75rem 1.5rem', borderRadius: '10px', fontWeight: 600 }}
                >
                  {submittingPayout ? 'Recording Payout...' : 'Confirm Payout'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
