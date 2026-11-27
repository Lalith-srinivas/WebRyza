import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { 
  CreditCard, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  QrCode, 
  ShieldCheck, 
  Info,
  Scan,
  Copy,
  Check
} from 'lucide-react';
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
  const [copiedUri, setCopiedUri] = useState(false);

  // Live UPI QR Preview canvas ref
  const qrCanvasRef = useRef(null);

  const cleanUpi = upiId.trim().toLowerCase();
  const cleanDisplayName = upiDisplayName.trim();
  const isValidUpi = Boolean(
    cleanUpi &&
    cleanUpi.includes('@') &&
    cleanUpi.indexOf('@') > 0 &&
    cleanUpi.indexOf('@') < cleanUpi.length - 1
  );

  // Dynamic UPI URI without any payment amount
  const previewUpiUri = isValidUpi 
    ? `upi://pay?pa=${cleanUpi}&pn=${encodeURIComponent(cleanDisplayName || 'WebRyza')}&cu=INR`
    : '';

  // Render QR code dynamically on unsaved changes without touching Firestore
  useEffect(() => {
    if (!qrCanvasRef.current || !isValidUpi || !previewUpiUri) return;

    QRCode.toCanvas(
      qrCanvasRef.current,
      previewUpiUri,
      {
        width: 220,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff'
        },
        errorCorrectionLevel: 'M'
      },
      (err) => {
        if (err) {
          console.error('Failed to render live UPI verification QR:', err);
        }
      }
    );
  }, [previewUpiUri, isValidUpi]);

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

  const handleCopyUri = () => {
    if (!previewUpiUri) return;
    navigator.clipboard.writeText(previewUpiUri);
    setCopiedUri(true);
    setTimeout(() => setCopiedUri(false), 2000);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setStatusMessage({ type: '', text: '' });

    // Client-side validations
    if (!cleanUpi) {
      setStatusMessage({ type: 'error', text: 'UPI ID is required.' });
      return;
    }
    if (!cleanUpi.includes('@') || cleanUpi.indexOf('@') === 0 || cleanUpi.indexOf('@') === cleanUpi.length - 1) {
      setStatusMessage({ type: 'error', text: 'Invalid UPI ID format. It must contain "@" with valid user and bank handles (e.g. yourhandle@bank).' });
      return;
    }
    if (!cleanDisplayName) {
      setStatusMessage({ type: 'error', text: 'UPI Display Name is required.' });
      return;
    }

    setSaving(true);
    try {
      await savePaymentConfig({
        upiId: cleanUpi,
        upiDisplayName: cleanDisplayName,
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

            {/* LIVE UPI QR PREVIEW SECTION */}
            <div 
              style={{
                marginBottom: '2rem',
                padding: '1.5rem',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-color)',
                borderRadius: '16px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h4 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 600, color: 'var(--accent-neon)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <QrCode size={18} /> Live UPI QR Preview
                </h4>
                {isValidUpi ? (
                  <span style={{ fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-neon)', background: 'rgba(57, 255, 20, 0.12)', padding: '0.25rem 0.65rem', borderRadius: '6px', border: '1px solid rgba(57, 255, 20, 0.3)' }}>
                    <CheckCircle2 size={13} /> Live Unsaved Preview
                  </span>
                ) : (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'rgba(255, 255, 255, 0.05)', padding: '0.25rem 0.65rem', borderRadius: '6px' }}>
                    Enter valid UPI ID to preview
                  </span>
                )}
              </div>

              {isValidUpi ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                  {/* High contrast canvas container for camera scanning */}
                  <div 
                    style={{
                      background: '#ffffff',
                      padding: '12px',
                      borderRadius: '16px',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '1rem'
                    }}
                  >
                    <canvas ref={qrCanvasRef} style={{ display: 'block', maxWidth: '100%', height: 'auto' }} />
                  </div>

                  {/* Recipient details */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginBottom: '1.25rem' }}>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {cleanDisplayName || 'WebRyza'}
                    </div>
                    <div style={{ fontFamily: 'monospace', fontSize: '0.9rem', color: 'var(--accent-neon)' }}>
                      {cleanUpi}
                    </div>
                  </div>

                  {/* Verification instruction banner */}
                  <div 
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      color: 'var(--text-primary)',
                      fontSize: '0.88rem',
                      background: 'rgba(57, 255, 20, 0.08)',
                      border: '1px solid rgba(57, 255, 20, 0.25)',
                      borderRadius: '12px',
                      padding: '0.85rem 1.15rem',
                      maxWidth: '480px',
                      textAlign: 'left',
                      lineHeight: '1.4'
                    }}
                  >
                    <Scan size={20} style={{ color: 'var(--accent-neon)', flexShrink: 0 }} />
                    <span>
                      Scan this QR using Google Pay, PhonePe or any UPI app to verify the recipient details.
                    </span>
                  </div>

                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.75rem', maxWidth: '460px', lineHeight: '1.4' }}>
                    ℹ️ No payment amount is encoded in this verification QR. Scan it with any UPI app to confirm your registered bank name appears before saving.
                  </div>
                </div>
              ) : (
                <div 
                  style={{
                    padding: '2.5rem 1rem',
                    textAlign: 'center',
                    border: '1px dashed rgba(255, 255, 255, 0.15)',
                    borderRadius: '12px',
                    color: 'var(--text-secondary)'
                  }}
                >
                  <QrCode size={40} style={{ opacity: 0.35, marginBottom: '0.6rem' }} />
                  <div style={{ fontSize: '0.92rem', fontWeight: 500, color: 'var(--text-primary)' }}>QR Preview Unavailable</div>
                  <div style={{ fontSize: '0.8rem', marginTop: '0.3rem', opacity: 0.8 }}>
                    Enter a valid UPI ID (e.g. <code>handle@bank</code>) above to generate your live verification QR code.
                  </div>
                </div>
              )}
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
                  Saving UPI Settings...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save UPI Settings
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 600, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Info size={18} style={{ color: 'var(--accent-neon)' }} />
                Encoded UPI URI
              </h4>
              {previewUpiUri && (
                <button
                  type="button"
                  onClick={handleCopyUri}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: copiedUri ? 'var(--accent-neon)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    fontSize: '0.75rem'
                  }}
                  title="Copy UPI URI"
                >
                  {copiedUri ? <Check size={13} /> : <Copy size={13} />}
                  {copiedUri ? 'Copied' : 'Copy URI'}
                </button>
              )}
            </div>
            <div style={{ background: 'rgba(0, 0, 0, 0.3)', padding: '1rem', borderRadius: '12px', fontFamily: 'monospace', fontSize: '0.82rem', wordBreak: 'break-all', color: previewUpiUri ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
              {previewUpiUri || `upi://pay?pa=yourhandle@bank&pn=WebRyza&cu=INR`}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              Parameters: <code>pa</code> = UPI ID, <code>pn</code> = Display Name, <code>cu</code> = INR. (No amount parameter <code>am</code> is added).
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
