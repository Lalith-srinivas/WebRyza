import React, { useState, useEffect } from 'react';
import { CreditCard, Save, CheckCircle2, AlertCircle, RefreshCw, QrCode, ShieldCheck, Info } from 'lucide-react';
import { fetchPaymentConfig, savePaymentConfig } from '../../../services/weddingService';
import { useAuth } from '../../../context/AuthContext';
import { formatWeddingDate } from '../../../utils/weddingCommission';

export default function PaymentSettings() {
  const { currentUser } = useAuth();
  const [upiId, setUpiId] = useState('');
  const [upiDisplayName, setUpiDisplayName] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);
  const [updatedBy, setUpdatedBy] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  const loadConfig = async () => {
    setLoading(true);
    setStatusMessage({ type: '', text: '' });
    try {
      const config = await fetchPaymentConfig();
      setUpiId(config.upiId || '');
      setUpiDisplayName(config.upiDisplayName || '');
      setUpdatedAt(config.updatedAt || null);
      setUpdatedBy(config.updatedBy || '');
    } catch (err) {
      console.error('Failed to load payment config:', err);
      setStatusMessage({ type: 'error', text: 'Failed to load UPI payment configuration.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setStatusMessage({ type: '', text: '' });

    // Client-side validations
    const cleanUpi = upiId.trim().toLowerCase();
    if (!cleanUpi) {
      setStatusMessage({ type: 'error', text: 'UPI ID is required.' });
      return;
    }
    if (!cleanUpi.includes('@')) {
      setStatusMessage({ type: 'error', text: 'Invalid UPI ID format. It must contain "@" (e.g. yourhandle@bank).' });
      return;
    }
    if (!upiDisplayName.trim()) {
      setStatusMessage({ type: 'error', text: 'UPI Display Name is required.' });
      return;
    }

    setSaving(true);
    try {
      await savePaymentConfig({
        upiId: cleanUpi,
        upiDisplayName: upiDisplayName.trim(),
        adminUid: currentUser?.email || currentUser?.uid || 'admin'
      });
      setStatusMessage({ type: 'success', text: 'WebRyza UPI payment configuration saved successfully!' });
      await loadConfig();
    } catch (err) {
      console.error('Error saving payment config:', err);
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save payment configuration.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="payment-settings-page animate-fade-in">
      <div className="settings-header-banner glass-card" style={{ padding: '1.5rem', borderRadius: '16px', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.6rem', margin: 0 }}>
            <CreditCard size={24} style={{ color: 'var(--accent-neon)' }} />
            WebRyza UPI Configuration
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: '0.4rem 0 0', fontSize: '0.9rem' }}>
            Configure the official WebRyza receiving UPI ID for wedding invitation order payments.
          </p>
        </div>
        <button
          type="button"
          onClick={loadConfig}
          disabled={loading || saving}
          className="admin-btn secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1rem', borderRadius: '10px' }}
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {statusMessage.text && (
        <div 
          className="glass-card" 
          style={{ 
            padding: '1rem 1.25rem', 
            borderRadius: '12px', 
            marginBottom: '1.5rem', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem',
            background: statusMessage.type === 'success' ? 'rgba(57, 255, 20, 0.1)' : 'rgba(255, 59, 48, 0.1)',
            borderColor: statusMessage.type === 'success' ? 'rgba(57, 255, 20, 0.3)' : 'rgba(255, 59, 48, 0.3)',
            color: statusMessage.type === 'success' ? 'var(--accent-neon)' : '#ff4d4f'
          }}
        >
          {statusMessage.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span style={{ fontSize: '0.95rem', fontWeight: 500 }}>{statusMessage.text}</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        {/* Settings Form */}
        <div className="glass-card" style={{ padding: '2rem', borderRadius: '16px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <QrCode size={20} style={{ color: 'var(--accent-neon)' }} />
            Active Payment Details
          </h3>

          <form onSubmit={handleSave}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                WebRyza UPI ID <span style={{ color: '#ff4d4f' }}>*</span>
              </label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="e.g. webryza@okhdfcbank"
                required
                disabled={loading || saving}
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: 'var(--text-primary)',
                  fontSize: '1rem',
                  fontFamily: 'monospace',
                  outline: 'none'
                }}
              />
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.35rem', display: 'block' }}>
                This UPI ID is displayed on customer payment screens and encoded into the generated dynamic QR code.
              </span>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                UPI Display Name (Beneficiary) <span style={{ color: '#ff4d4f' }}>*</span>
              </label>
              <input
                type="text"
                value={upiDisplayName}
                onChange={(e) => setUpiDisplayName(e.target.value)}
                placeholder="e.g. WebRyza"
                required
                disabled={loading || saving}
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: 'var(--text-primary)',
                  fontSize: '1rem',
                  outline: 'none'
                }}
              />
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.35rem', display: 'block' }}>
                Name shown as the payee recipient on UPI applications (GPay, PhonePe, Paytm).
              </span>
            </div>

            <button
              type="submit"
              disabled={loading || saving}
              className="admin-btn primary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.6rem',
                padding: '0.85rem 1.75rem',
                borderRadius: '12px',
                fontWeight: 600,
                fontSize: '1rem',
                cursor: saving ? 'not-allowed' : 'pointer'
              }}
            >
              {saving ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  Saving Configuration...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>
          </form>

          {updatedAt && (
            <div style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              <div>Last modified: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{formatWeddingDate(updatedAt, true)}</span></div>
              {updatedBy && <div>Modified by: <span style={{ color: 'var(--text-primary)' }}>{updatedBy}</span></div>}
            </div>
          )}
        </div>

        {/* Security & Audit Guidelines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-card" style={{ padding: '1.75rem', borderRadius: '16px' }}>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-neon)' }}>
              <ShieldCheck size={18} />
              Security & Order Snapshots
            </h4>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '0.75rem' }}>
              • <strong>Real-time Customer Applications:</strong> New customer orders placed on <code>cards.webryza.in</code> will automatically read and display this active configuration.
            </p>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '0.75rem' }}>
              • <strong>Historical Record Protection:</strong> Changing the UPI ID here never modifies past orders. Each wedding card record stores its own snapshot of the UPI ID used when the payment was initiated.
            </p>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
              • <strong>Admin Authorization Only:</strong> Firestore security rules strictly restrict writing to <code>app_settings/payment_config</code> to authenticated WebRyza Administrators.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '1.75rem', borderRadius: '16px', borderLeft: '4px solid var(--accent-neon)' }}>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Info size={18} style={{ color: 'var(--accent-neon)' }} />
              Live Preview
            </h4>
            <div style={{ background: 'rgba(0, 0, 0, 0.3)', padding: '1rem', borderRadius: '12px', fontFamily: 'monospace', fontSize: '0.85rem' }}>
              <div style={{ color: 'var(--text-secondary)' }}>upi://pay?pa={upiId || 'webryza@upi'}&pn={encodeURIComponent(upiDisplayName || 'WebRyza')}&cu=INR</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
