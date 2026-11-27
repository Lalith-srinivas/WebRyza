import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import { 
  RefreshCcw, 
  Trash2, 
  FolderKanban, 
  CalendarHeart, 
  RefreshCw, 
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { 
  subscribeToTrashWeddingCards, 
  restoreWeddingCard, 
  permanentlyDeleteWeddingCard 
} from '../../services/weddingService';
import { formatCurrency, formatWeddingDate } from '../../utils/weddingCommission';
import { getPaymentDetails } from '../../utils/paymentDetails';
import { useAuth } from '../../context/AuthContext';
import Toast from '../../components/admin/wedding/Toast';

export default function Trash() {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('wedding'); // 'wedding' | 'projects'

  // WebRyza Projects in Trash
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Wedding Cards in Trash
  const [weddingCards, setWeddingCards] = useState([]);
  const [loadingWedding, setLoadingWedding] = useState(true);
  const [restoreWeddingTarget, setRestoreWeddingTarget] = useState(null);
  const [permanentDeleteWeddingTarget, setPermanentDeleteWeddingTarget] = useState(null);

  const [toast, setToast] = useState(null);
  const [actionInProgress, setActionInProgress] = useState(false);

  // Load WebRyza Projects in Trash
  const fetchTrashProjects = async () => {
    try {
      setLoadingProjects(true);
      const q = query(collection(db, 'projects'), where('deleted', '==', true));
      const querySnapshot = await getDocs(q);
      
      const projectsList = [];
      querySnapshot.forEach((docSnap) => {
        projectsList.push({ id: docSnap.id, ...docSnap.data() });
      });
      
      setProjects(projectsList);
    } catch (error) {
      console.error("Error fetching trash projects:", error);
      setToast({ type: 'error', message: 'Failed to load trashed projects.' });
    } finally {
      setLoadingProjects(false);
    }
  };

  useEffect(() => {
    fetchTrashProjects();

    // Subscribe to soft-deleted wedding cards in real time
    const unsubWeddingTrash = subscribeToTrashWeddingCards(
      (cards) => {
        setWeddingCards(cards);
        setLoadingWedding(false);
      },
      (err) => {
        console.error("Error subscribing to trash wedding cards:", err);
        setLoadingWedding(false);
      }
    );

    return () => {
      unsubWeddingTrash();
    };
  }, []);

  // WebRyza Project Restore
  const handleRestoreProject = async (id) => {
    try {
      await updateDoc(doc(db, 'projects', id), {
        deleted: false
      });
      setToast({ type: 'success', message: 'WebRyza project restored successfully.' });
      fetchTrashProjects();
    } catch (error) {
      console.error("Error restoring project:", error);
      setToast({ type: 'error', message: 'Failed to restore project.' });
    }
  };

  // WebRyza Project Permanent Delete
  const confirmPermanentDeleteProject = (id) => {
    setDeleteConfirmId(id);
  };

  const executePermanentDeleteProject = async () => {
    if (deleteConfirmId) {
      try {
        await deleteDoc(doc(db, 'projects', deleteConfirmId));
        setDeleteConfirmId(null);
        setToast({ type: 'success', message: 'WebRyza project permanently deleted.' });
        fetchTrashProjects();
      } catch (error) {
        console.error("Error permanently deleting project:", error);
        setToast({ type: 'error', message: 'Failed to delete project.' });
      }
    }
  };

  // Wedding Card Restore Handler
  const executeRestoreWeddingCard = async () => {
    if (!restoreWeddingTarget) return;
    try {
      setActionInProgress(true);
      await restoreWeddingCard(
        restoreWeddingTarget.id, 
        currentUser?.email || currentUser?.uid || 'admin'
      );
      setToast({
        type: 'success',
        message: `Restored wedding card for ${restoreWeddingTarget.brideName} & ${restoreWeddingTarget.groomName}!`
      });
      setRestoreWeddingTarget(null);
    } catch (err) {
      console.error("Error restoring wedding card:", err);
      setToast({
        type: 'error',
        message: err.message || 'Failed to restore wedding card.'
      });
    } finally {
      setActionInProgress(false);
    }
  };

  // Wedding Card Permanent Delete Handler
  const executePermanentDeleteWeddingCard = async () => {
    if (!permanentDeleteWeddingTarget) return;
    try {
      setActionInProgress(true);
      await permanentlyDeleteWeddingCard(permanentDeleteWeddingTarget.id);
      setToast({
        type: 'success',
        message: `Permanently deleted wedding card for ${permanentDeleteWeddingTarget.brideName} & ${permanentDeleteWeddingTarget.groomName}.`
      });
      setPermanentDeleteWeddingTarget(null);
    } catch (err) {
      console.error("Error permanently deleting wedding card:", err);
      setToast({
        type: 'error',
        message: err.message || 'Failed to permanently delete wedding card.'
      });
    } finally {
      setActionInProgress(false);
    }
  };

  return (
    <div>
      <div className="admin-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Trash2 size={26} style={{ color: 'var(--accent-neon)' }} />
            Trash
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: '0.3rem 0 0', fontSize: '0.9rem' }}>
            View, restore, or permanently delete soft-deleted WebRyza projects and wedding cards.
          </p>
        </div>
      </div>

      {/* Tabs Row */}
      <div 
        className="table-controls glass-card" 
        style={{ 
          padding: '0.85rem 1.25rem', 
          borderRadius: '16px', 
          marginBottom: '1.5rem', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap', 
          gap: '1rem' 
        }}
      >
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setActiveTab('wedding')}
            className={`admin-btn ${activeTab === 'wedding' ? 'primary' : 'secondary'}`}
            style={{ padding: '0.6rem 1.25rem', borderRadius: '10px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <CalendarHeart size={16} />
            Wedding Cards ({weddingCards.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={`admin-btn ${activeTab === 'projects' ? 'primary' : 'secondary'}`}
            style={{ padding: '0.6rem 1.25rem', borderRadius: '10px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <FolderKanban size={16} />
            WebRyza Projects ({projects.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            fetchTrashProjects();
          }}
          className="admin-btn secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.85rem', borderRadius: '8px', fontSize: '0.82rem' }}
        >
          <RefreshCw size={14} className={loadingProjects || loadingWedding ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* TAB 1: WEDDING CARDS TRASH */}
      {activeTab === 'wedding' && (
        <>
          {loadingWedding ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              Loading trashed wedding cards...
            </div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>S.No</th>
                    <th>Wedding Card ID</th>
                    <th>Bride Name</th>
                    <th>Groom Name</th>
                    <th>Wedding Date</th>
                    <th>Amount</th>
                    <th>Payment Status</th>
                    <th>Partner</th>
                    <th>Deleted Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {weddingCards.length === 0 ? (
                    <tr>
                      <td colSpan="10" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                        No wedding invitation projects in Trash.
                      </td>
                    </tr>
                  ) : (
                    weddingCards.map((card, index) => {
                      const paymentDetails = getPaymentDetails(card);
                      const amount = paymentDetails.amount || card.paymentAmount || card.amountCharged;
                      const cardIdDisplay = card.cardId || card.card || card.id;
                      const partnerDisplay = card.partnerShopName || (card.partnerId && card.partnerId !== 'direct' ? card.partnerId : 'Direct');

                      return (
                        <tr key={card.id}>
                          <td>{index + 1}</td>
                          <td>
                            <span style={{ fontFamily: 'monospace', color: 'var(--accent-neon)', fontWeight: 600, fontSize: '0.85rem' }}>
                              {cardIdDisplay}
                            </span>
                          </td>
                          <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{card.brideName}</td>
                          <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{card.groomName}</td>
                          <td>{formatWeddingDate(card.weddingDate)}</td>
                          <td style={{ fontWeight: 600 }}>{formatCurrency(amount)}</td>
                          <td>
                            {paymentDetails.verificationStatus === 'verified' ? (
                              <span className="payment-badge paid" style={{ background: 'rgba(57, 255, 20, 0.15)', color: 'var(--accent-neon)', borderColor: 'rgba(57, 255, 20, 0.4)' }}>
                                Verified
                              </span>
                            ) : paymentDetails.verificationStatus === 'rejected' ? (
                              <span className="payment-badge" style={{ background: 'rgba(255, 77, 79, 0.15)', color: '#ff4d4f', borderColor: 'rgba(255, 77, 79, 0.4)' }}>
                                Rejected
                              </span>
                            ) : (
                              <span className={`payment-badge ${card.paymentStatus || 'pending'}`}>
                                {card.paymentStatus || 'Pending'}
                              </span>
                            )}
                          </td>
                          <td>
                            <span style={{ color: partnerDisplay === 'Direct' ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                              {partnerDisplay}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            {formatWeddingDate(card.deletedAt, true)}
                          </td>
                          <td>
                            <div className="action-btns">
                              <button
                                className="icon-btn"
                                onClick={() => setRestoreWeddingTarget(card)}
                                title="Restore Wedding Card"
                                style={{ color: 'var(--accent-neon)' }}
                              >
                                <RefreshCcw size={18} />
                              </button>
                              <button
                                className="icon-btn delete"
                                onClick={() => setPermanentDeleteWeddingTarget(card)}
                                title="Permanently Delete"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* TAB 2: WEBRYZA GENERAL PROJECTS TRASH */}
      {activeTab === 'projects' && (
        <>
          {loadingProjects ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              Loading trash...
            </div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>S.No</th>
                    <th>Project Name</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                        No WebRyza projects in trash.
                      </td>
                    </tr>
                  ) : (
                    projects.map((project, index) => (
                      <tr key={project.id}>
                        <td>{index + 1}</td>
                        <td style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>{project.projectName}</td>
                        <td style={{ textTransform: 'capitalize', color: 'var(--text-secondary)' }}>{project.category}</td>
                        <td>
                          <span className={`status-badge ${project.process}`} style={{ opacity: 0.6 }}>
                            {project.process}
                          </span>
                        </td>
                        <td>
                          <div className="action-btns">
                            <button className="icon-btn" onClick={() => handleRestoreProject(project.id)} title="Restore">
                              <RefreshCcw size={18} />
                            </button>
                            <button className="icon-btn delete" onClick={() => confirmPermanentDeleteProject(project.id)} title="Delete Permanently">
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* MODAL 1: Permanent Delete Confirmation for WebRyza General Project */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="modal-overlay">
            <Motion.div 
              className="confirm-modal-content bg-glass"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <h3>Delete Permanently?</h3>
              <p>Are you sure you want to permanently delete this project? This cannot be undone.</p>
              <div className="confirm-modal-actions">
                <button className="btn btn-secondary" onClick={() => setDeleteConfirmId(null)}>
                  Cancel
                </button>
                <button className="btn btn-danger" onClick={executePermanentDeleteProject}>
                  Delete Permanently
                </button>
              </div>
            </Motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: Restore Wedding Card Confirmation */}
      <AnimatePresence>
        {restoreWeddingTarget && (
          <div className="modal-overlay">
            <Motion.div 
              className="confirm-modal-content bg-glass"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <h3 style={{ color: 'var(--accent-neon)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <RotateCcw size={20} /> Restore Wedding Invitation?
              </h3>
              <p>
                Are you sure you want to restore the wedding project for{' '}
                <strong style={{ color: '#fff' }}>
                  {restoreWeddingTarget.brideName} & {restoreWeddingTarget.groomName}
                </strong>{' '}
                (<span style={{ fontFamily: 'monospace', color: 'var(--accent-neon)' }}>{restoreWeddingTarget.cardId || restoreWeddingTarget.id}</span>)?
              </p>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.5rem', lineHeight: '1.4' }}>
                The wedding project will be restored to active projects. Its original public wedding website URL and card ID remain unchanged and will become accessible again immediately.
              </p>
              <div className="confirm-modal-actions">
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setRestoreWeddingTarget(null)}
                  disabled={actionInProgress}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={executeRestoreWeddingCard}
                  disabled={actionInProgress}
                >
                  {actionInProgress ? 'Restoring...' : 'Confirm Restore'}
                </button>
              </div>
            </Motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 3: Permanently Delete Wedding Card Confirmation */}
      <AnimatePresence>
        {permanentDeleteWeddingTarget && (
          <div className="modal-overlay">
            <Motion.div 
              className="confirm-modal-content bg-glass"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <h3 style={{ color: '#ff4d4f', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <AlertTriangle size={20} /> Permanently Delete Wedding Card?
              </h3>
              <p>
                Are you sure you want to permanently delete the wedding project for{' '}
                <strong style={{ color: '#fff' }}>
                  {permanentDeleteWeddingTarget.brideName} & {permanentDeleteWeddingTarget.groomName}
                </strong>{' '}
                (<span style={{ fontFamily: 'monospace', color: '#ff4d4f' }}>{permanentDeleteWeddingTarget.cardId || permanentDeleteWeddingTarget.id}</span>)?
              </p>
              <div style={{ background: 'rgba(255, 77, 79, 0.08)', border: '1px solid rgba(255, 77, 79, 0.25)', borderRadius: '10px', padding: '0.85rem', marginTop: '0.75rem', fontSize: '0.82rem', color: '#ff8585', lineHeight: '1.4' }}>
                <strong>CRITICAL WARNING:</strong> This operation cannot be undone. The Firestore document and associated payment ledger records will be permanently removed.
              </div>
              <div className="confirm-modal-actions">
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setPermanentDeleteWeddingTarget(null)}
                  disabled={actionInProgress}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-danger" 
                  onClick={executePermanentDeleteWeddingCard}
                  disabled={actionInProgress}
                >
                  {actionInProgress ? 'Deleting...' : 'Permanently Delete'}
                </button>
              </div>
            </Motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast notifications */}
      {toast && (
        <Toast toast={toast} onClose={() => setToast(null)} />
      )}
    </div>
  );
}
