import React, { useState, useMemo } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Film,
  Copy,
  Check,
  Sparkles,
  RotateCcw,
  AlertTriangle,
  Edit3,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import {
  VIDEO_PROMPT_STYLES,
  resolveVideoPromptStyleKey,
  isKnownVideoPromptStyle,
  extractWeddingPromptDetails,
  buildPromptVars
} from '../../../utils/videoPrompts';

export default function VideoPromptsModal({
  project,
  isOpen,
  onClose,
  onShowToast
}) {
  if (!isOpen || !project) return null;

  return (
    <VideoPromptsModalBody
      key={project.id || project.cardId || 'prompt-modal'}
      project={project}
      onClose={onClose}
      onShowToast={onShowToast}
    />
  );
}

function VideoPromptsModalBody({ project, onClose, onShowToast }) {
  const [activeStyleKey, setActiveStyleKey] = useState(() =>
    resolveVideoPromptStyleKey(project.videoStyle)
  );
  const [details, setDetails] = useState(() => extractWeddingPromptDetails(project));
  const [copiedKey, setCopiedKey] = useState(null); // 'p1' | 'p2' | 'both' | null
  const [showFieldsEditor, setShowFieldsEditor] = useState(false);

  const activeStyleObj = useMemo(
    () => VIDEO_PROMPT_STYLES.find((s) => s.key === activeStyleKey) || VIDEO_PROMPT_STYLES[0],
    [activeStyleKey]
  );

  const promptVars = useMemo(() => buildPromptVars(details), [details]);

  const renderedPrompts = useMemo(() => {
    return activeStyleObj.prompts.map((p) => ({
      ...p,
      text: p.build(promptVars)
    }));
  }, [activeStyleObj, promptVars]);

  const customerSelectedStyleKey = resolveVideoPromptStyleKey(project.videoStyle);
  const styleMatchedKnown = isKnownVideoPromptStyle(project.videoStyle);

  const missingWarnings = [];
  if (!details.brideName?.trim()) missingWarnings.push('Bride Name');
  if (!details.groomName?.trim()) missingWarnings.push('Groom Name');
  if (!details.weddingDate?.trim()) missingWarnings.push('Wedding Date');
  if (!details.weddingTime?.trim()) missingWarnings.push('Wedding Time');
  if (!details.venueName?.trim() && !details.venueAddress?.trim()) missingWarnings.push('Venue');

  const handleCopy = async (text, key, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2200);
      if (onShowToast) {
        onShowToast({
          type: 'success',
          message: `${label} copied to clipboard!`
        });
      }
    } catch (err) {
      console.error('Clipboard copy failed:', err);
      if (onShowToast) {
        onShowToast({
          type: 'error',
          message: 'Could not copy automatically. Please select text and copy manually.'
        });
      }
    }
  };

  const handleCopyBoth = () => {
    const combined = renderedPrompts
      .map((p) => `=== ${p.title} ===\n\n${p.text}`)
      .join('\n\n' + '─'.repeat(50) + '\n\n');
    handleCopy(combined, 'both', 'Both Video Prompts');
  };

  const handleResetFields = () => {
    setDetails(extractWeddingPromptDetails(project));
    if (onShowToast) {
      onShowToast({
        type: 'info',
        message: 'Prompt fields reset to saved order data.'
      });
    }
  };

  const handleFieldChange = (field, value) => {
    setDetails((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <AnimatePresence>
      <div
        className="modal-overlay"
        onClick={onClose}
        style={{ zIndex: 10050 }}
      >
        <Motion.div
          className="wedding-modal-content bg-glass"
          style={{
            maxWidth: '960px',
            width: '96%',
            maxHeight: '92vh',
            padding: '1.85rem',
            border: '1px solid rgba(57, 255, 20, 0.3)',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75)'
          }}
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button className="modal-close" onClick={onClose} title="Close prompts">
            <X size={22} />
          </button>

          {/* Header */}
          <div style={{ marginBottom: '1.25rem', paddingRight: '2.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <span
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: 'rgba(57, 255, 20, 0.12)',
                  border: '1px solid rgba(57, 255, 20, 0.35)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-neon)'
                }}
              >
                <Sparkles size={20} />
              </span>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.35rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  AI Video Generation Prompts
                  <span
                    style={{
                      fontSize: '0.75rem',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '20px',
                      background: 'rgba(57, 255, 20, 0.12)',
                      color: 'var(--accent-neon)',
                      border: '1px solid rgba(57, 255, 20, 0.3)',
                      fontWeight: 600
                    }}
                  >
                    Auto-Filled
                  </span>
                </h2>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                  Wedding: <strong style={{ color: '#fff' }}>{project.brideName || 'Bride'} & {project.groomName || 'Groom'}</strong>
                  {' • '}
                  Order ID: <span style={{ fontFamily: 'monospace', color: 'var(--accent-neon)' }}>{project.cardId || project.id}</span>
                  {project.videoStyle && (
                    <>
                      {' • '}
                      Selected Option: <strong style={{ color: 'var(--accent-neon)' }}>🎬 {project.videoStyle}</strong>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Style Switcher Bar */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.025)',
              border: '1px solid var(--border-color)',
              borderRadius: '14px',
              padding: '0.85rem 1rem',
              marginBottom: '1rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Prompt Style Template
              </span>
              {!styleMatchedKnown && project.videoStyle && (
                <span style={{ fontSize: '0.76rem', color: '#ffb300' }}>
                  Unmapped style "{project.videoStyle}" — choose the matching template below
                </span>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {VIDEO_PROMPT_STYLES.map((style) => {
                const isSelectedTab = activeStyleKey === style.key;
                const isCustomerPick = styleMatchedKnown && customerSelectedStyleKey === style.key;
                return (
                  <button
                    key={style.key}
                    type="button"
                    onClick={() => setActiveStyleKey(style.key)}
                    style={{
                      padding: '0.45rem 0.85rem',
                      borderRadius: '10px',
                      border: isSelectedTab
                        ? `1px solid ${style.badgeColor}`
                        : '1px solid rgba(255,255,255,0.1)',
                      background: isSelectedTab
                        ? 'rgba(255, 255, 255, 0.08)'
                        : 'rgba(255, 255, 255, 0.02)',
                      color: isSelectedTab ? '#fff' : 'var(--text-secondary)',
                      fontSize: '0.82rem',
                      fontWeight: isSelectedTab ? 700 : 500,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <Film size={14} style={{ color: style.badgeColor }} />
                    <span>{style.formStyleName}</span>
                    {isCustomerPick && (
                      <span
                        style={{
                          fontSize: '0.65rem',
                          padding: '0.1rem 0.4rem',
                          borderRadius: '6px',
                          background: 'rgba(57, 255, 20, 0.16)',
                          color: 'var(--accent-neon)',
                          fontWeight: 700
                        }}
                      >
                        Selected
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.55rem' }}>
              <strong style={{ color: activeStyleObj.badgeColor }}>{activeStyleObj.promptTitle}:</strong>{' '}
              {activeStyleObj.description}
            </div>
          </div>

          {/* Filled Values Summary & Optional Quick Editor */}
          <div
            style={{
              background: 'rgba(0, 0, 0, 0.28)',
              border: missingWarnings.length > 0
                ? '1px solid rgba(255, 179, 0, 0.4)'
                : '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '14px',
              padding: '0.85rem 1rem',
              marginBottom: '1.25rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.82rem' }}>
                <strong style={{ color: '#fff' }}>Filled Details:</strong>
                <span style={{ color: 'var(--accent-neon)' }}>{promptVars.brideName}</span>
                <span style={{ color: 'var(--text-secondary)' }}>&</span>
                <span style={{ color: 'var(--accent-neon)' }}>{promptVars.groomName}</span>
                <span style={{ color: 'var(--text-secondary)' }}>•</span>
                <span>{promptVars.weddingDate}</span>
                <span style={{ color: 'var(--text-secondary)' }}>•</span>
                <span>{promptVars.weddingTime}</span>
                <span style={{ color: 'var(--text-secondary)' }}>•</span>
                <span style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'inline-block', verticalAlign: 'bottom' }} title={promptVars.fullVenue}>
                  {promptVars.fullVenue}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowFieldsEditor((v) => !v)}
                  style={{ fontSize: '0.76rem', padding: '0.3rem 0.65rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <Edit3 size={13} />
                  {showFieldsEditor ? 'Hide Editor' : 'Customize Fields'}
                  {showFieldsEditor ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>
              </div>
            </div>

            {missingWarnings.length > 0 && (
              <div style={{ marginTop: '0.55rem', display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.77rem', color: '#ffb300' }}>
                <AlertTriangle size={14} />
                <span>
                  Missing in order record: <strong>{missingWarnings.join(', ')}</strong>. Click "Customize Fields" to fill before copying.
                </span>
              </div>
            )}

            {showFieldsEditor && (
              <div style={{ marginTop: '0.9rem', paddingTop: '0.9rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }} className="admin-form">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.74rem' }}>Bride Name</label>
                    <input
                      type="text"
                      value={details.brideName}
                      onChange={(e) => handleFieldChange('brideName', e.target.value)}
                      placeholder="Bride Name"
                      style={{ padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.74rem' }}>Groom Name</label>
                    <input
                      type="text"
                      value={details.groomName}
                      onChange={(e) => handleFieldChange('groomName', e.target.value)}
                      placeholder="Groom Name"
                      style={{ padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.74rem' }}>Wedding Date</label>
                    <input
                      type="text"
                      value={details.weddingDate}
                      onChange={(e) => handleFieldChange('weddingDate', e.target.value)}
                      placeholder="e.g. 26 Nov 2026"
                      style={{ padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.74rem' }}>Wedding Time</label>
                    <input
                      type="text"
                      value={details.weddingTime}
                      onChange={(e) => handleFieldChange('weddingTime', e.target.value)}
                      placeholder="e.g. 10:30 AM"
                      style={{ padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.74rem' }}>Venue Name</label>
                    <input
                      type="text"
                      value={details.venueName}
                      onChange={(e) => handleFieldChange('venueName', e.target.value)}
                      placeholder="Hall / Convention Center"
                      style={{ padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.74rem' }}>City (for Temple Heritage)</label>
                    <input
                      type="text"
                      value={details.city}
                      onChange={(e) => handleFieldChange('city', e.target.value)}
                      placeholder="e.g. Hyderabad"
                      style={{ padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
                    <label style={{ fontSize: '0.74rem' }}>Venue Full Address</label>
                    <input
                      type="text"
                      value={details.venueAddress}
                      onChange={(e) => handleFieldChange('venueAddress', e.target.value)}
                      placeholder="Full venue address"
                      style={{ padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.65rem' }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                    Note: Editing here only customizes the prompts below and does not modify the customer's saved order record.
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleResetFields}
                    style={{ fontSize: '0.75rem', padding: '0.28rem 0.6rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                  >
                    <RotateCcw size={12} /> Reset
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Two Prompts Grid / Stack */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            {renderedPrompts.map((promptItem) => {
              const keyId = `p${promptItem.part}`;
              const isCopied = copiedKey === keyId;
              return (
                <div
                  key={promptItem.part}
                  style={{
                    background: 'rgba(18, 18, 20, 0.9)',
                    border: isCopied
                      ? '1px solid var(--accent-neon)'
                      : '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    transition: 'border-color 0.2s ease'
                  }}
                >
                  {/* Prompt Card Header */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.85rem 1.1rem',
                      background: 'rgba(255, 255, 255, 0.03)',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.07)',
                      flexWrap: 'wrap',
                      gap: '0.5rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <span
                        style={{
                          background: activeStyleObj.badgeColor,
                          color: '#000',
                          fontWeight: 800,
                          fontSize: '0.72rem',
                          padding: '0.18rem 0.55rem',
                          borderRadius: '6px',
                          textTransform: 'uppercase'
                        }}
                      >
                        Video {promptItem.part}
                      </span>
                      <span style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>
                        {promptItem.title}
                      </span>
                    </div>

                    <button
                      type="button"
                      className={`btn btn-sm ${isCopied ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => handleCopy(promptItem.text, keyId, `Video ${promptItem.part} Prompt`)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontWeight: 600,
                        borderColor: isCopied ? 'var(--accent-neon)' : 'rgba(57, 255, 20, 0.35)',
                        color: isCopied ? '#000' : 'var(--accent-neon)'
                      }}
                    >
                      {isCopied ? <Check size={15} /> : <Copy size={15} />}
                      {isCopied ? 'Copied!' : `Copy Video ${promptItem.part} Prompt`}
                    </button>
                  </div>

                  {/* Prompt Body */}
                  <pre
                    style={{
                      margin: 0,
                      padding: '1rem 1.15rem',
                      fontFamily: 'inherit',
                      fontSize: '0.84rem',
                      lineHeight: '1.6',
                      color: '#e6e6e6',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      maxHeight: '300px',
                      overflowY: 'auto',
                      userSelect: 'text'
                    }}
                  >
                    {promptItem.text}
                  </pre>
                </div>
              );
            })}
          </div>

          {/* Modal Footer */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '1.4rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-color)',
              flexWrap: 'wrap',
              gap: '0.75rem'
            }}
          >
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Tip: Use Video 1 first, then pass the end frame / characters into Video 2 continuation.
            </span>

            <div style={{ display: 'flex', gap: '0.65rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleCopyBoth}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  borderColor: copiedKey === 'both' ? 'var(--accent-neon)' : undefined,
                  color: copiedKey === 'both' ? 'var(--accent-neon)' : undefined
                }}
              >
                {copiedKey === 'both' ? <Check size={15} /> : <Copy size={15} />}
                {copiedKey === 'both' ? 'Copied Both Prompts!' : 'Copy Both Prompts'}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onClose}
              >
                Done
              </button>
            </div>
          </div>
        </Motion.div>
      </div>
    </AnimatePresence>
  );
}
