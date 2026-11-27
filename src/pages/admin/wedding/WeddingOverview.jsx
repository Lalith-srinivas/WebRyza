import React, { useState, useEffect } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  HeartHandshake, 
  FolderKanban, 
  CheckCircle2, 
  Clock, 
  IndianRupee, 
  CreditCard, 
  Users, 
  TrendingUp, 
  AlertCircle,
  Film,
  HandCoins,
  XCircle,
  Video,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { 
  recordWeddingPayment,
  togglePartnerStatus,
  deletePartner,
  changePartnerUsername,
  subscribeToPartners,
  subscribeToWeddingCards,
  subscribeToPartnerSettlements,
  moveWeddingCardToTrash
} from '../../../services/weddingService';
import { useAuth } from '../../../context/AuthContext';
import { 
  formatCurrency, 
  formatWeddingDate,
  getOrderCommission 
} from '../../../utils/weddingCommission';
import { getPaymentDetails } from '../../../utils/paymentDetails';
import MonthlyRevenueChart from '../../../components/admin/wedding/MonthlyRevenueChart';
import WeddingProjectDetailModal from '../../../components/admin/wedding/WeddingProjectDetailModal';
import RecordPaymentModal from '../../../components/admin/wedding/RecordPaymentModal';
import PartnerDetailModal from '../../../components/admin/wedding/PartnerDetailModal';
import PartnerQrModal from '../../../components/admin/wedding/PartnerQrModal';
import ChangeUsernameModal from '../../../components/admin/wedding/ChangeUsernameModal';
import ResetPasswordModal from '../../../components/admin/wedding/ResetPasswordModal';
import Toast from '../../../components/admin/wedding/Toast';

export default function WeddingOverview() {
  const { currentUser } = useAuth();
  const [projects, setProjects] = useState([]);
  const [partners, setPartners] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [selectedProject, setSelectedProject] = useState(null);
  const [paymentProject, setPaymentProject] = useState(null);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [qrPartner, setQrPartner] = useState(null);
  const [usernamePartner, setUsernamePartner] = useState(null);
  const [passwordPartner, setPasswordPartner] = useState(null);
  const [toast, setToast] = useState(null);
  const [deleteConfirmPartner, setDeleteConfirmPartner] = useState(null);
  const [deleteConfirmProject, setDeleteConfirmProject] = useState(null);

  const executeDeletePartner = async () => {
    if (!deleteConfirmPartner) return;
    try {
      const res = await deletePartner(deleteConfirmPartner.id);
      setToast({
        type: 'success',
        message: `Partner "${deleteConfirmPartner.shopName}" deleted and username "${res.releasedUsername}" released successfully.`
      });
      setDeleteConfirmPartner(null);
      if (selectedPartner?.id === deleteConfirmPartner.id) {
        setSelectedPartner(null);
      }
    } catch (err) {
      console.error('Failed to delete partner:', err);
      setToast({
        type: 'error',
        message: err.message || 'Failed to delete partner shop.'
      });
    }
  };

  const executeDeleteProject = async () => {
    if (!deleteConfirmProject) return;
    try {
      await moveWeddingCardToTrash(
        deleteConfirmProject.id,
        currentUser?.email || currentUser?.uid || 'admin'
      );
      setToast({
        type: 'success',
        message: 'Wedding project moved to Trash. You can restore it anytime from the Trash page.'
      });
      setDeleteConfirmProject(null);
      if (selectedProject?.id === deleteConfirmProject.id) {
        setSelectedProject(null);
      }
    } catch (err) {
      console.error('Failed to move wedding project to trash:', err);
      setToast({
        type: 'error',
        message: err.message || 'Failed to move wedding project to trash.'
      });
    }
  };

  useEffect(() => {
    const unsubPartners = subscribeToPartners((partnersList) => {
      setPartners(partnersList);
      setLoading(false);
    }, () => setLoading(false));

    const unsubCards = subscribeToWeddingCards((cardsList) => {
      setProjects(cardsList);
    });

    const unsubSettlements = subscribeToPartnerSettlements((records) => {
      setSettlements(records);
    });

    return () => {
      unsubPartners();
      unsubCards();
      unsubSettlements();
    };
  }, []);

  // Calculations dynamically computed according to Part 1: Dashboard Overview
  const totalWeddingOrders = projects.length;
  const totalProjects = totalWeddingOrders;

  // Verification classification (Do not count pending or rejected payments as verified revenue!)
  const verifiedOrders = projects.filter((p) => getPaymentDetails(p).verificationStatus === 'verified');
  const rejectedOrders = projects.filter((p) => getPaymentDetails(p).verificationStatus === 'rejected');
  const pendingVerificationOrders = projects.filter(
    (p) => getPaymentDetails(p).verificationStatus === 'pending'
  );

  // Total Verified Revenue: Customer payments from successfully verified orders only
  const totalRevenue = verifiedOrders.reduce((sum, p) => {
    const pd = getPaymentDetails(p);
    return sum + (Number(p.amountReceivedByWebryza || pd.amount || p.paymentAmount || p.amountCharged) || 0);
  }, 0);
  const totalReceived = totalRevenue;

  // Partner commission & WebRyza revenue calculated under fixed ₹500 partner model for verified orders
  let totalPartnerCommission = 0;
  let totalWebRyzaRevenue = 0;

  verifiedOrders.forEach((p) => {
    const comm = getOrderCommission(p);
    totalPartnerCommission += (Number(comm.partnerCommission) || 0);
    totalWebRyzaRevenue += (Number(comm.webryzaRevenue) || 0);
  });

  // Payment Verification Counts
  const paymentsVerificationPendingCount = pendingVerificationOrders.length;
  const paymentsVerifiedCount = verifiedOrders.length;
  const paymentsRejectedCount = rejectedOrders.length;

  // Wedding Videos Counts
  const weddingVideosPendingCount = projects.filter((p) => {
    if (p.videoRequired !== true) return false;
    const isCompleted = p.videoProductionStatus === 'completed' || p.videoStatus === 'uploaded' || (p.videoUrl && p.videoStatus !== 'pending');
    return !isCompleted;
  }).length;

  const weddingVideosCompletedCount = projects.filter((p) => {
    return p.videoProductionStatus === 'completed' || p.videoStatus === 'uploaded' || (p.videoUrl && p.videoStatus !== 'pending');
  }).length;

  // Partners & Settlement Payouts
  const totalPartnersCount = partners.length;
  const totalPartnerPayouts = settlements.reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
  const partnerOutstandingBalance = Math.max(0, totalPartnerCommission - totalPartnerPayouts);

  // Additional Project Breakdown Counts
  const confirmedOrdersCount = projects.filter((p) => p.status === 'confirmed').length;
  const buildingOrdersCount = projects.filter((p) => p.status === 'building' || p.status === 'in_progress').length;
  const liveDeliveredCount = projects.filter((p) => p.status === 'completed' || !!p.websiteUrl).length;

  // Video Breakdown Counts
  const videosRequestedCount = projects.filter((p) => p.videoRequired === true).length;
  const noVideoNeededCount = projects.filter((p) => p.videoRequired === false).length;

  // Payment status breakdown
  const paidCount = projects.filter((p) => p.paymentStatus === 'paid').length;
  const partialCount = projects.filter((p) => p.paymentStatus === 'partial').length;
  const pendingPaymentCount = projects.filter((p) => p.paymentStatus === 'pending' || !p.paymentStatus).length;

  // Recent 6 registrations
  const recentRegistrations = [...projects].slice(0, 6);

  const handleSavePayment = async (paymentData) => {
    await recordWeddingPayment(paymentData);
    setToast({
      type: 'success',
      message: `Recorded payment of ${formatCurrency(paymentData.amount)} successfully!`
    });
    if (selectedProject) {
      const updated = projects.find((p) => p.id === selectedProject.id);
      if (updated) setSelectedProject(updated);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.08 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <div>
      <Toast toast={toast} onClose={() => setToast(null)} />

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
          Loading Wedding Cards overview...
        </div>
      ) : (
        <Motion.div variants={containerVariants} initial="hidden" animate="visible">
          {/* Categorized Dashboard Statistics Sections */}
          <div className="wedding-dashboard-sections">

            {/* SECTION 1: PROJECTS & WEDDING ORDERS */}
            <div className="dashboard-category-section">
              <div className="dashboard-category-header">
                <div className="category-header-left">
                  <div className="category-icon-bubble" style={{ background: 'rgba(57, 255, 20, 0.1)', color: 'var(--accent-neon)' }}>
                    <FolderKanban size={20} />
                  </div>
                  <div>
                    <h3 className="category-title">Projects & Wedding Orders</h3>
                    <span className="category-subtitle">Customer order intake & website development pipeline</span>
                  </div>
                  <span className="category-badge neon">{totalWeddingOrders} Orders</span>
                </div>
                <Link to="/webryza-admin/wedding-cards/projects" className="category-section-link">
                  View All Orders <ArrowRight size={15} />
                </Link>
              </div>

              <div className="wedding-stats-grid">
                {/* Total Orders */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(57, 255, 20, 0.1)', color: 'var(--accent-neon)' }}>
                    <HeartHandshake size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Total Wedding Orders</h4>
                    <div className="stat-value">{totalWeddingOrders}</div>
                    <div className="stat-subtext">All customer orders</div>
                  </div>
                </Motion.div>

                {/* Confirmed Orders */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(0, 200, 255, 0.1)', color: '#00c8ff' }}>
                    <CheckCircle2 size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Confirmed Orders</h4>
                    <div className="stat-value" style={{ color: '#00c8ff' }}>{confirmedOrdersCount}</div>
                    <div className="stat-subtext">Confirmed project orders</div>
                  </div>
                </Motion.div>

                {/* In Production */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(255, 179, 0, 0.12)', color: '#ffb300' }}>
                    <Clock size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>In Production</h4>
                    <div className="stat-value" style={{ color: buildingOrdersCount > 0 ? '#ffb300' : 'inherit' }}>
                      {buildingOrdersCount}
                    </div>
                    <div className="stat-subtext">Design & customization</div>
                  </div>
                </Motion.div>

                {/* Live Delivered Websites */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(76, 175, 80, 0.12)', color: '#4caf50' }}>
                    <TrendingUp size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Live Delivered Websites</h4>
                    <div className="stat-value" style={{ color: '#4caf50' }}>{liveDeliveredCount}</div>
                    <div className="stat-subtext">Published & delivered</div>
                  </div>
                </Motion.div>
              </div>
            </div>

            {/* SECTION 2: PAYMENTS & REVENUE */}
            <div className="dashboard-category-section">
              <div className="dashboard-category-header">
                <div className="category-header-left">
                  <div className="category-icon-bubble" style={{ background: 'rgba(186, 104, 200, 0.15)', color: '#ba68c8' }}>
                    <IndianRupee size={20} />
                  </div>
                  <div>
                    <h3 className="category-title">Payments & Revenue Verification</h3>
                    <span className="category-subtitle">Customer transactions, UPI UTR verification & revenue share</span>
                  </div>
                  {paymentsVerificationPendingCount > 0 ? (
                    <span className="category-badge warning">{paymentsVerificationPendingCount} Pending Review</span>
                  ) : (
                    <span className="category-badge success">All Verified</span>
                  )}
                </div>
                <Link to="/webryza-admin/wedding-cards/payment-settings" className="category-section-link">
                  Payment Settings <ArrowRight size={15} />
                </Link>
              </div>

              <div className="wedding-stats-grid">
                {/* Total Revenue */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(156, 39, 176, 0.1)', color: '#ba68c8' }}>
                    <IndianRupee size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Total Revenue</h4>
                    <div className="stat-value">{formatCurrency(totalRevenue)}</div>
                    <div className="stat-subtext">Verified customer payments</div>
                  </div>
                </Motion.div>

                {/* Total WebRyza Revenue */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(57, 255, 20, 0.12)', color: 'var(--accent-neon)' }}>
                    <TrendingUp size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Total WebRyza Revenue</h4>
                    <div className="stat-value" style={{ color: 'var(--accent-neon)' }}>
                      {formatCurrency(totalWebRyzaRevenue)}
                    </div>
                    <div className="stat-subtext">Net verified revenue</div>
                  </div>
                </Motion.div>

                {/* Payments Verification Pending */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(255, 179, 0, 0.12)', color: '#ffb300' }}>
                    <Clock size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Payments Verification Pending</h4>
                    <div className="stat-value" style={{ color: paymentsVerificationPendingCount > 0 ? '#ffb300' : 'inherit' }}>
                      {paymentsVerificationPendingCount}
                    </div>
                    <div className="stat-subtext">Requires admin review</div>
                  </div>
                </Motion.div>

                {/* Payments Verified */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(76, 175, 80, 0.12)', color: '#4caf50' }}>
                    <CheckCircle2 size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Payments Verified</h4>
                    <div className="stat-value" style={{ color: '#4caf50' }}>
                      {paymentsVerifiedCount}
                    </div>
                    <div className="stat-subtext">Confirmed bank receipts</div>
                  </div>
                </Motion.div>

                {/* Payments Rejected */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(255, 77, 79, 0.12)', color: '#ff4d4f' }}>
                    <XCircle size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Payments Rejected</h4>
                    <div className="stat-value" style={{ color: paymentsRejectedCount > 0 ? '#ff4d4f' : 'inherit' }}>
                      {paymentsRejectedCount}
                    </div>
                    <div className="stat-subtext">Declined submissions</div>
                  </div>
                </Motion.div>
              </div>
            </div>

            {/* SECTION 3: WEDDING VIDEOS */}
            <div className="dashboard-category-section">
              <div className="dashboard-category-header">
                <div className="category-header-left">
                  <div className="category-icon-bubble" style={{ background: 'rgba(255, 193, 7, 0.15)', color: '#ffc107' }}>
                    <Film size={20} />
                  </div>
                  <div>
                    <h3 className="category-title">Wedding Video Production</h3>
                    <span className="category-subtitle">Video requests, animation styles & production queue status</span>
                  </div>
                  {weddingVideosPendingCount > 0 ? (
                    <span className="category-badge warning">{weddingVideosPendingCount} In Production Queue</span>
                  ) : (
                    <span className="category-badge success">All Produced</span>
                  )}
                </div>
              </div>

              <div className="wedding-stats-grid">
                {/* Videos Pending */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(255, 193, 7, 0.1)', color: '#ffc107' }}>
                    <Film size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Wedding Videos Pending</h4>
                    <div className="stat-value" style={{ color: weddingVideosPendingCount > 0 ? '#ffc107' : 'inherit' }}>
                      {weddingVideosPendingCount}
                    </div>
                    <div className="stat-subtext">Production queue</div>
                  </div>
                </Motion.div>

                {/* Videos Completed */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(57, 255, 20, 0.1)', color: 'var(--accent-neon)' }}>
                    <Video size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Wedding Videos Completed</h4>
                    <div className="stat-value" style={{ color: 'var(--accent-neon)' }}>
                      {weddingVideosCompletedCount}
                    </div>
                    <div className="stat-subtext">Live website videos</div>
                  </div>
                </Motion.div>

                {/* Video Requested (Yes) */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(0, 200, 255, 0.1)', color: '#00c8ff' }}>
                    <Sparkles size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Videos Requested</h4>
                    <div className="stat-value" style={{ color: '#00c8ff' }}>
                      {videosRequestedCount}
                    </div>
                    <div className="stat-subtext">Couples selected Video (Yes)</div>
                  </div>
                </Motion.div>

                {/* No Video Needed (No) */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-secondary)' }}>
                    <XCircle size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>No Video Needed</h4>
                    <div className="stat-value" style={{ color: 'var(--text-secondary)' }}>
                      {noVideoNeededCount}
                    </div>
                    <div className="stat-subtext">Opted out / No video needed</div>
                  </div>
                </Motion.div>
              </div>
            </div>

            {/* SECTION 4: PARTNERS & SETTLEMENTS */}
            <div className="dashboard-category-section">
              <div className="dashboard-category-header">
                <div className="category-header-left">
                  <div className="category-icon-bubble" style={{ background: 'rgba(33, 150, 243, 0.15)', color: '#2196f3' }}>
                    <Users size={20} />
                  </div>
                  <div>
                    <h3 className="category-title">Partner Network & Settlements</h3>
                    <span className="category-subtitle">Printer shops, commissions (₹500/order) & manual settlement records</span>
                  </div>
                  <span className="category-badge info">{totalPartnersCount} Partners</span>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <Link to="/webryza-admin/wedding-cards/partners" className="category-section-link">
                    Partners <ArrowRight size={15} />
                  </Link>
                  <Link to="/webryza-admin/wedding-cards/settlements" className="category-section-link">
                    Settlements <ArrowRight size={15} />
                  </Link>
                </div>
              </div>

              <div className="wedding-stats-grid">
                {/* Total Partners */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(33, 150, 243, 0.1)', color: '#2196f3' }}>
                    <Users size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Total Partners</h4>
                    <div className="stat-value">{totalPartnersCount}</div>
                    <div className="stat-subtext">Registered printer shops</div>
                  </div>
                </Motion.div>

                {/* Total Partner Commission */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(0, 200, 255, 0.1)', color: '#00c8ff' }}>
                    <HandCoins size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Total Partner Commission</h4>
                    <div className="stat-value" style={{ color: '#00c8ff' }}>{formatCurrency(totalPartnerCommission)}</div>
                    <div className="stat-subtext">Fixed ₹500 per partner order</div>
                  </div>
                </Motion.div>

                {/* Total Partner Payouts */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: 'rgba(50, 215, 75, 0.1)', color: '#32d74b' }}>
                    <CreditCard size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Total Partner Payouts</h4>
                    <div className="stat-value" style={{ color: '#32d74b' }}>{formatCurrency(totalPartnerPayouts)}</div>
                    <div className="stat-subtext">{settlements.length} manual payouts settled</div>
                  </div>
                </Motion.div>

                {/* Outstanding Payable */}
                <Motion.div className="wedding-stat-card bg-glass" variants={itemVariants}>
                  <div className="wedding-stat-icon" style={{ background: partnerOutstandingBalance > 0 ? 'rgba(255, 179, 0, 0.12)' : 'rgba(50, 215, 75, 0.1)', color: partnerOutstandingBalance > 0 ? '#ffb300' : '#32d74b' }}>
                    <Clock size={28} />
                  </div>
                  <div className="wedding-stat-info">
                    <h4>Outstanding Payable</h4>
                    <div className="stat-value" style={{ color: partnerOutstandingBalance > 0 ? '#ffb300' : '#32d74b' }}>
                      {formatCurrency(partnerOutstandingBalance)}
                    </div>
                    <div className="stat-subtext">Unsettled commission balance</div>
                  </div>
                </Motion.div>
              </div>
            </div>

          </div>

          {/* 2-Column: Monthly Revenue Chart + Payment Breakdown */}
          <div className="dashboard-grid-2col">
            {/* Monthly Revenue Chart */}
            <Motion.div className="dashboard-panel bg-glass" variants={itemVariants}>
              <div className="dashboard-panel-header">
                <h3>
                  <TrendingUp size={20} color="var(--accent-neon)" />
                  Monthly WebRyza Revenue
                </h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Commission only (Last 6 Months)
                </span>
              </div>
              <MonthlyRevenueChart projects={projects} />
            </Motion.div>

            {/* Payment Summary */}
            <Motion.div className="dashboard-panel bg-glass" variants={itemVariants}>
              <div className="dashboard-panel-header">
                <h3>
                  <CreditCard size={20} color="var(--accent-neon)" />
                  Payment Summary
                </h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {totalProjects} Total Orders
                </span>
              </div>

              <div className="payment-breakdown-list">
                <div className="breakdown-row">
                  <div className="breakdown-left">
                    <span className="breakdown-indicator paid"></span>
                    <div>
                      <div style={{ fontWeight: 600 }}>Fully Paid</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {paidCount} projects ({totalProjects > 0 ? Math.round((paidCount / totalProjects) * 100) : 0}%)
                      </div>
                    </div>
                  </div>
                  <span className="payment-badge paid">Paid</span>
                </div>

                <div className="breakdown-row">
                  <div className="breakdown-left">
                    <span className="breakdown-indicator partial"></span>
                    <div>
                      <div style={{ fontWeight: 600 }}>Partially Paid</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {partialCount} projects ({totalProjects > 0 ? Math.round((partialCount / totalProjects) * 100) : 0}%)
                      </div>
                    </div>
                  </div>
                  <span className="payment-badge partial">Partial</span>
                </div>

                <div className="breakdown-row">
                  <div className="breakdown-left">
                    <span className="breakdown-indicator pending"></span>
                    <div>
                      <div style={{ fontWeight: 600 }}>Pending Payment</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {pendingPaymentCount} projects ({totalProjects > 0 ? Math.round((pendingPaymentCount / totalProjects) * 100) : 0}%)
                      </div>
                    </div>
                  </div>
                  <span className="payment-badge pending">Pending</span>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(57, 255, 20, 0.04)', borderRadius: '14px', border: '1px solid rgba(57, 255, 20, 0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Collected vs Due:</span>
                  <strong style={{ color: 'white' }}>
                    {totalWebRyzaRevenue > 0 ? Math.round((totalReceived / totalWebRyzaRevenue) * 100) : 100}% Collected
                  </strong>
                </div>
                {/* Progress Bar */}
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${totalWebRyzaRevenue > 0 ? Math.min(100, (totalReceived / totalWebRyzaRevenue) * 100) : 0}%`,
                      background: 'var(--accent-neon)',
                      boxShadow: '0 0 10px var(--accent-neon)'
                    }}
                  />
                </div>
              </div>
            </Motion.div>
          </div>

          {/* Partner-Wise Project Statistics Table */}
          <Motion.div className="dashboard-panel bg-glass" style={{ marginBottom: '2.5rem' }} variants={itemVariants}>
            <div className="dashboard-panel-header">
              <h3>
                <Users size={20} color="var(--accent-neon)" />
                Partner Performance Summary ({partners.length} Shops)
              </h3>
            </div>

            {partners.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                No partner shops registered yet. Go to the Partners tab to register your first printing partner.
              </div>
            ) : (
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Partner Code</th>
                      <th>Shop Name</th>
                      <th>Owner</th>
                      <th>Projects</th>
                      <th>Total Charged</th>
                      <th>WebRyza Share</th>
                      <th>Amount Received</th>
                      <th>Outstanding</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {partners.map((partner) => {
                      const partnerProjs = projects.filter((p) => p.partnerId === partner.partnerCode || p.partnerId === partner.id);
                      const projCount = partnerProjs.length || partner.totalProjects || 0;
                      const partnerCharged = partnerProjs.reduce((a, b) => a + (Number(b.amountCharged) || 0), 0) || partner.totalAmountCharged || 0;
                      const partnerShare = partnerProjs.reduce((a, b) => a + (Number(b.webryzaShare) || 0), 0) || partner.totalAmountDue || 0;
                      const partnerPaid = partnerProjs.reduce((a, b) => a + (Number(b.amountReceivedByWebryza) || 0), 0) || partner.totalAmountPaid || 0;
                      const partnerDue = Math.max(0, partnerShare - partnerPaid);

                      return (
                        <tr
                          key={partner.id}
                          style={{ cursor: 'pointer' }}
                          onClick={() => setSelectedPartner(partner)}
                          title="Click to view partner details"
                        >
                          <td style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent-neon)' }}>
                            {partner.partnerCode}
                          </td>
                          <td style={{ fontWeight: 600 }}>{partner.shopName}</td>
                          <td>{partner.ownerName}</td>
                          <td>{projCount}</td>
                          <td>{formatCurrency(partnerCharged)}</td>
                          <td>{formatCurrency(partnerShare)}</td>
                          <td style={{ color: '#4caf50' }}>{formatCurrency(partnerPaid)}</td>
                          <td style={{ color: partnerDue > 0 ? '#ff4d4f' : 'var(--text-secondary)', fontWeight: 600 }}>
                            {formatCurrency(partnerDue)}
                          </td>
                          <td>
                            <span className={`status-badge ${partner.isActive !== false ? 'active' : 'suspended'}`}>
                              {partner.isActive !== false ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Motion.div>

          {/* Recent Wedding Registrations */}
          <Motion.div className="dashboard-panel bg-glass" variants={itemVariants}>
            <div className="dashboard-panel-header">
              <h3>
                <HeartHandshake size={20} color="var(--accent-neon)" />
                Recent Wedding Registrations
              </h3>
            </div>

            {recentRegistrations.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                No wedding projects registered yet.
              </div>
            ) : (
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Couple</th>
                      <th>Wedding Date</th>
                      <th>Partner Shop</th>
                      <th>Amount Charged</th>
                      <th>WebRyza Share</th>
                      <th>Status</th>
                      <th>Payment</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRegistrations.map((proj) => (
                      <tr key={proj.id}>
                        <td
                          style={{ fontWeight: 600, color: 'var(--accent-neon)', cursor: 'pointer' }}
                          onClick={() => setSelectedProject(proj)}
                        >
                          {proj.brideName} & {proj.groomName}
                        </td>
                        <td>{formatWeddingDate(proj.weddingDate)}</td>
                        <td>
                          {proj.partnerShopName || (
                            <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Direct</span>
                          )}
                        </td>
                        <td>{formatCurrency(proj.amountCharged)}</td>
                        <td style={{ fontWeight: 600 }}>{formatCurrency(proj.webryzaShare)}</td>
                        <td>
                          <span className={`status-badge ${proj.status}`}>
                            {proj.status}
                          </span>
                        </td>
                        <td>
                          {(() => {
                            const pd = getPaymentDetails(proj);
                            if (pd.verificationStatus === 'verified') {
                              return (
                                <span className="payment-badge paid" style={{ background: 'rgba(57, 255, 20, 0.15)', color: 'var(--accent-neon)', borderColor: 'rgba(57, 255, 20, 0.4)' }}>
                                  Verified
                                </span>
                              );
                            }
                            if (pd.verificationStatus === 'rejected') {
                              return (
                                <span className="payment-badge" style={{ background: 'rgba(255, 77, 79, 0.15)', color: '#ff4d4f', borderColor: 'rgba(255, 77, 79, 0.4)' }}>
                                  Rejected
                                </span>
                              );
                            }
                            return (
                              <span className={`payment-badge ${proj.paymentStatus || 'pending'}`}>
                                {proj.paymentStatus || 'Pending'}
                              </span>
                            );
                          })()}
                        </td>
                        <td>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setSelectedProject(proj)}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Motion.div>
        </Motion.div>
      )}

      {/* Detail Modal */}
      <WeddingProjectDetailModal
        project={selectedProject ? projects.find((p) => p.id === selectedProject.id) || selectedProject : null}
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        onOpenRecordPayment={(proj) => setPaymentProject(proj)}
        onShowToast={(t) => setToast(t)}
        onProjectUpdated={() => {}}
        onDelete={(proj) => {
          setSelectedProject(null);
          setDeleteConfirmProject(proj);
        }}
      />

      {/* Payment Recording Modal */}
      <RecordPaymentModal
        weddingCard={paymentProject}
        isOpen={Boolean(paymentProject)}
        onClose={() => setPaymentProject(null)}
        onSavePayment={handleSavePayment}
      />

      {/* Partner Detail Modal */}
      <PartnerDetailModal
        partner={selectedPartner}
        partnerProjects={projects.filter((p) => p.partnerId === selectedPartner?.partnerCode || p.partnerId === selectedPartner?.id)}
        isOpen={Boolean(selectedPartner)}
        onClose={() => setSelectedPartner(null)}
        onEdit={() => {
          setSelectedPartner(null);
        }}
        onToggleStatus={async (pId, pActive) => {
          await togglePartnerStatus(pId, pActive);
          setToast({ type: 'success', message: pActive ? 'Partner activated.' : 'Partner deactivated.' });
          setSelectedPartner(null);
        }}
        onDelete={(p) => {
          setSelectedPartner(null);
          setDeleteConfirmPartner(p);
        }}
        onOpenQr={(p) => setQrPartner(p)}
        onCopyLink={(p) => {
          navigator.clipboard.writeText(p.registrationUrl);
          setToast({ type: 'success', message: 'Registration link copied!' });
        }}
        onOpenChangeUsername={(p) => setUsernamePartner(p)}
        onOpenResetPassword={(p) => setPasswordPartner(p)}
        onSelectProject={(proj) => {
          setSelectedPartner(null);
          setSelectedProject(proj);
        }}
      />

      {/* QR Modal */}
      <PartnerQrModal
        partner={qrPartner}
        onClose={() => setQrPartner(null)}
        onShowToast={(t) => setToast(t)}
      />

      {/* Change Username Modal */}
      <ChangeUsernameModal
        partner={usernamePartner}
        isOpen={Boolean(usernamePartner)}
        onClose={() => setUsernamePartner(null)}
        onChangeUsername={async (partnerId, newUsername) => {
          await changePartnerUsername(partnerId, newUsername);
          setToast({ type: 'success', message: `Username updated to "${newUsername}"!` });
        }}
      />

      {/* Reset Password Modal */}
      <ResetPasswordModal
        partner={passwordPartner}
        isOpen={Boolean(passwordPartner)}
        onClose={() => setPasswordPartner(null)}
      />

      {/* Delete Partner Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmPartner && (
          <div className="modal-overlay">
            <Motion.div
              className="confirm-modal-content bg-glass"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <h3>Delete Partner Shop?</h3>
              <p>
                Are you sure you want to permanently delete <strong>{deleteConfirmPartner.shopName}</strong> ({deleteConfirmPartner.partnerCode})? 
                Existing wedding projects and payment histories will be safely preserved.
              </p>
              <div className="confirm-modal-actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => setDeleteConfirmPartner(null)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-danger"
                  onClick={executeDeletePartner}
                >
                  Confirm Delete
                </button>
              </div>
            </Motion.div>
          </div>
        )}

        {/* Move Wedding Project to Trash Confirmation Modal */}
        {deleteConfirmProject && (
          <div className="modal-overlay">
            <Motion.div
              className="confirm-modal-content bg-glass"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <h3 style={{ color: 'var(--accent-neon)' }}>Move to Trash?</h3>
              <p>
                Are you sure you want to move the wedding invitation project for{' '}
                <strong style={{ color: '#fff' }}>
                  {deleteConfirmProject.brideName} & {deleteConfirmProject.groomName}
                </strong>{' '}
                (<span style={{ fontFamily: 'monospace', color: 'var(--accent-neon)' }}>{deleteConfirmProject.cardId || deleteConfirmProject.id}</span>) to Trash?
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.5rem', lineHeight: '1.4' }}>
                The wedding invitation will be hidden from active lists. All wedding details, couple information, payment ledger, and Cloudinary assets remain completely intact and can be restored at any time from the Trash page.
              </p>
              <div className="confirm-modal-actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => setDeleteConfirmProject(null)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-danger"
                  onClick={executeDeleteProject}
                >
                  Move to Trash
                </button>
              </div>
            </Motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
