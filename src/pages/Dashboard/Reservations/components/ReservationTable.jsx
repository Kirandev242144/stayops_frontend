import React, { useState, useEffect } from 'react';
import { 
  FiMoreVertical, 
  FiMoreHorizontal, 
  FiFileText, 
  FiXCircle, 
  FiDollarSign, 
  FiHome, 
  FiCalendar, 
  FiMessageSquare, 
  FiPhone, 
  FiX, 
  FiChevronRight 
} from 'react-icons/fi';
import { RESERVATION_STATUS } from '../constants';
import { calculateFolio } from '../../Frontdesk/utils/folioCalculator';
import { getTodayStr, getBookingDates } from '../utils/reservationFilters';

function formatStayDates(checkIn, checkOut) {
  if (!checkIn || !checkOut) return `${checkIn || ''} → ${checkOut || ''}`;
  try {
    const cin = new Date(checkIn);
    const cout = new Date(checkOut);
    const cinStr = cin.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    const coutStr = cout.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    const diffMs = cout.getTime() - cin.getTime();
    const nights = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));
    return `${cinStr} → ${coutStr} (${nights}N)`;
  } catch {
    return `${checkIn} → ${checkOut}`;
  }
}

function getStatusInfo(b) {
  const isCancelled = b.status === 'cancelled' || b.status === RESERVATION_STATUS.CANCELLED;
  const isCheckedOut = b.status === 'checkedout' || b.status === RESERVATION_STATUS.CHECKED_OUT || b.status === 'Checked Out';
  const isCheckedIn = b.status === 'checkedin' || b.status === RESERVATION_STATUS.CHECKED_IN || b.status === 'Checked In' || b.status === 'inhouse' || b.status === 'occupied';
  const isNoShow = b.status === 'no_show' || b.status === RESERVATION_STATUS.NO_SHOW || b.status === 'No-Show';

  if (isCancelled) return { label: 'Cancelled', className: 'cancelled' };
  if (isCheckedOut) return { label: 'Checked Out', className: 'checkedout' };
  if (isCheckedIn) return { label: 'In-House', className: 'inhouse' };
  if (isNoShow) return { label: 'No-Show', className: 'noshow' };
  return { label: 'Confirmed', className: 'confirmed' };
}

function getActivityTag(b, todayStr) {
  const isCancelled = b.status === 'cancelled' || b.status === RESERVATION_STATUS.CANCELLED;
  const isCheckedOut = b.status === 'checkedout' || b.status === RESERVATION_STATUS.CHECKED_OUT || b.status === 'Checked Out';
  const isCheckedIn = b.status === 'checkedin' || b.status === RESERVATION_STATUS.CHECKED_IN || b.status === 'Checked In' || b.status === 'inhouse' || b.status === 'occupied';
  const isNoShow = b.status === 'no_show' || b.status === RESERVATION_STATUS.NO_SHOW || b.status === 'No-Show';

  if (isCancelled || isNoShow || isCheckedOut) return null;
  const { checkIn: bIn, checkOut: bOut } = getBookingDates(b);

  if (isCheckedIn) {
    if (bOut === todayStr) return { label: 'Departing Today', type: 'departing' };
    return { label: 'In-House', type: 'inhouse' };
  }
  if (bIn === todayStr) return { label: 'Arriving Today', type: 'arriving' };
  if (bIn && bIn < todayStr) return { label: 'Late Arrival', type: 'late' };
  return null;
}

export default function ReservationTable({
  reservations = [],
  mealOrders = [],
  taxSettings = null,
  dateFilter = 'today',
  onSelectDateFilter,
  onMarkPaid,
  onViewVoucher,
  onOpenCancelModal
}) {
  const [openMenuId, setOpenMenuId] = useState(null);
  const [activeSheetBooking, setActiveSheetBooking] = useState(null);
  const todayStr = getTodayStr();

  useEffect(() => {
    const handleOutsideClick = () => setOpenMenuId(null);
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  return (
    <>
      {/* ═════════════════════════════════════════════════════════
          1. NATIVE MOBILE APP CARD FEED (< 768px - Stitch Layout)
          Compact, scannable reservation cards designed for mobile
         ═════════════════════════════════════════════════════════ */}
      <div className="res-mobile-feed">
        {reservations.length === 0 ? (
          <div className="res-empty-state-box mobile">
            <span className="res-empty-title">
              {dateFilter === 'today'
                ? 'No active stays or arrivals today'
                : dateFilter === 'upcoming'
                ? 'No upcoming reservations'
                : 'No reservations found'}
            </span>
            <span className="res-empty-sub">
              {dateFilter === 'today'
                ? 'Check Upcoming reservations or view All Bookings.'
                : 'Try clearing your filters or selecting another date preset.'}
            </span>
            {dateFilter !== 'all' && onSelectDateFilter && (
              <button
                type="button"
                className="res-empty-action-btn"
                onClick={() => onSelectDateFilter('all')}
              >
                View All Bookings
              </button>
            )}
          </div>
        ) : (
          reservations.map(b => {
            const isCancelled = b.status === 'cancelled' || b.status === RESERVATION_STATUS.CANCELLED;
            const folio = calculateFolio(b, mealOrders, taxSettings);
            const isRefunded = folio.isRefunded || b.paymentStatus === 'Refunded' || b.paymentStatus === 'Refund Processed' || b.paymentStatus === 'Full Refund';
            const statusInfo = getStatusInfo(b);
            const activityTag = getActivityTag(b, todayStr);
            const initial = (b.guestName || 'G').charAt(0).toUpperCase();

            const guestsText = b.adultsCount
              ? `${b.adultsCount} Adult${b.adultsCount > 1 ? 's' : ''}${b.childrenCount > 0 ? `, ${b.childrenCount} Child${b.childrenCount > 1 ? 'ren' : ''}` : ''}`
              : `${b.guestCount || 1} Guest${(b.guestCount || 1) > 1 ? 's' : ''}`;

            return (
              <article key={b.id} className="res-mcard">
                {/* Top Row: Ref & Channel (Left) + Status Pill (Right) */}
                <div className="res-mcard-top">
                  <div className="res-mcard-top-left">
                    <span className="res-mcard-ref">{b.id}</span>
                    <span className="res-mcard-channel">{b.bookingSource || 'Walk-In'}</span>
                  </div>
                  <div className="res-mcard-top-right">
                    <span className={`res-mcard-status-badge ${statusInfo.className}`}>
                      <span className="res-mcard-status-dot"></span>
                      {statusInfo.label}
                    </span>
                  </div>
                </div>

                {/* Guest Profile & Financial Rate Row */}
                <div className="res-mcard-mid">
                  <div className="res-mcard-guest">
                    <div className="res-mcard-avatar">{initial}</div>
                    <div className="res-mcard-guest-info min-w-0">
                      <h3 className="res-mcard-guest-name truncate">{b.guestName || 'Guest'}</h3>
                      <p className="res-mcard-guest-phone truncate">
                        {b.guestPhone || 'No phone recorded'}
                      </p>
                    </div>
                  </div>

                  <div className="res-mcard-amount-block">
                    <span className="res-mcard-amount">&#8377;{folio.totalFolio.toLocaleString('en-IN')}</span>
                    {isCancelled ? (
                      <span className="res-mcard-pay-badge cancelled">
                        {isRefunded ? 'REFUNDED' : 'CANCELLED'}
                      </span>
                    ) : folio.balanceDue > 0 ? (
                      <span className="res-mcard-pay-badge due">
                        DUE &#8377;{folio.balanceDue.toLocaleString('en-IN')}
                      </span>
                    ) : (
                      <span className="res-mcard-pay-badge paid">PAID</span>
                    )}
                  </div>
                </div>

                {/* Stay & Room Details Strip */}
                <div className="res-mcard-details">
                  <div className="res-mcard-unit-row">
                    <FiHome size={12} className="res-mcard-icon" />
                    <span className="truncate">{b.roomUnit || 'Room Unit'} • {b.propertyName || 'Property'}</span>
                  </div>
                  <div className="res-mcard-dates-row">
                    <FiCalendar size={12} className="res-mcard-icon" />
                    <span className="truncate">{formatStayDates(b.checkIn, b.checkOut)} • {guestsText}</span>
                  </div>
                  {activityTag && (
                    <div className="res-mcard-tag-row">
                      <span className={`res-activity-tag ${activityTag.type}`}>{activityTag.label}</span>
                    </div>
                  )}
                </div>

                {/* Bottom Action Strip: Symmetrical & Uncluttered */}
                <div className="res-mcard-bot">
                  <button
                    type="button"
                    className="res-mcard-btn-voucher"
                    onClick={() => onViewVoucher(b)}
                  >
                    <FiFileText size={13} />
                    <span>Voucher</span>
                  </button>

                  {!isCancelled && folio.balanceDue > 0 && (
                    <button
                      type="button"
                      className="res-mcard-btn-pay"
                      onClick={() => onMarkPaid(b, folio)}
                      title="Mark payment received"
                    >
                      <FiDollarSign size={13} />
                      <span>Mark Paid</span>
                    </button>
                  )}

                  {b.guestPhone && (
                    <button
                      type="button"
                      className="res-mcard-btn-wa"
                      onClick={(e) => {
                        e.stopPropagation();
                        const clean = b.guestPhone.replace(/[^\d]/g, '');
                        window.open(`https://wa.me/${clean}?text=Hello%20${encodeURIComponent(b.guestName || '')},%20regarding%20your%20booking%20${b.id}...`, '_blank');
                      }}
                      title="Chat on WhatsApp"
                    >
                      <FiMessageSquare size={14} />
                    </button>
                  )}

                  <button
                    type="button"
                    className="res-mcard-btn-more"
                    onClick={() => setActiveSheetBooking(b)}
                    title="More actions"
                    aria-label="More actions"
                  >
                    <FiMoreHorizontal size={15} />
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* ═════════════════════════════════════════════════════════
          2. DESKTOP & LAPTOP HIGH-DENSITY TABLE (>= 769px)
         ═════════════════════════════════════════════════════════ */}
      <div className="res-table-card res-desktop-table">
        <table className="res-table">
          <thead>
            <tr>
              <th className="res-table-th">Booking Ref / Channel</th>
              <th className="res-table-th">Guest Details</th>
              <th className="res-table-th">Property Unit</th>
              <th className="res-table-th">Dates &amp; Stay</th>
              <th className="res-table-th">Amount &amp; Payment</th>
              <th className="res-table-th">Status</th>
              <th className="res-table-th">Actions</th>
            </tr>
          </thead>
          <tbody>
            {reservations.length === 0 ? (
              <tr>
                <td colSpan="7" className="res-empty-cell">
                  <div className="res-empty-state-box">
                    <span className="res-empty-title">
                      {dateFilter === 'today'
                        ? 'No active stays or arrivals today'
                        : dateFilter === 'upcoming'
                        ? 'No upcoming reservations'
                        : 'No reservations found'}
                    </span>
                    <span className="res-empty-sub">
                      {dateFilter === 'today'
                        ? 'You can check Upcoming reservations or view All Bookings.'
                        : 'Try clearing your filters or selecting another date preset.'}
                    </span>
                    {dateFilter !== 'all' && onSelectDateFilter && (
                      <button
                        type="button"
                        className="res-empty-action-btn"
                        onClick={() => onSelectDateFilter('all')}
                      >
                        View All Bookings
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              reservations.map(b => {
                const isOpen = openMenuId === b.id;
                const isCancelled = b.status === 'cancelled' || b.status === RESERVATION_STATUS.CANCELLED;
                const isCheckedOut = b.status === 'checkedout' || b.status === RESERVATION_STATUS.CHECKED_OUT || b.status === 'Checked Out';
                const isCheckedIn = b.status === 'checkedin' || b.status === RESERVATION_STATUS.CHECKED_IN || b.status === 'Checked In' || b.status === 'inhouse' || b.status === 'occupied';
                const isNoShow = b.status === 'no_show' || b.status === RESERVATION_STATUS.NO_SHOW || b.status === 'No-Show';
                const isCancellable = !isCancelled && !isCheckedOut && !isNoShow;

                const folio = calculateFolio(b, mealOrders, taxSettings);
                const collectedAmount = folio.paidAmount;
                const isRefunded = folio.isRefunded || b.paymentStatus === 'Refunded' || b.paymentStatus === 'Refund Processed' || b.paymentStatus === 'Full Refund' || b.refundStatus === 'REFUNDED' || b.isRefunded === true || (typeof b.notes === 'string' && (b.notes.includes('Refund:') || b.notes.includes('Refund Processed')));

                return (
                  <tr key={b.id} className={isOpen ? "res-row-active" : ""}>
                    <td className="res-table-td">
                      <strong className="res-ref-title">{b.id}</strong>
                      <span className="res-channel-badge">{b.bookingSource || 'Walk-In'}</span>
                    </td>

                    <td className="res-table-td">
                      <div className="res-guest-cell">
                        <div className="res-guest-avatar">
                          {b.guestName ? b.guestName.charAt(0).toUpperCase() : 'G'}
                        </div>
                        <div className="res-guest-info">
                          <span className="res-guest-name">{b.guestName}</span>
                          <span className="res-guest-phone">{b.guestPhone}</span>
                        </div>
                      </div>
                    </td>

                    <td className="res-table-td">
                      <span className="res-prop-title">{b.propertyName}</span>
                      <div className="res-sub-text">
                        {b.roomUnit} &mdash; {
                          b.adultsCount
                            ? `${b.adultsCount} Adult${b.adultsCount > 1 ? 's' : ''}${b.childrenCount > 0 ? `, ${b.childrenCount} Child${b.childrenCount > 1 ? 'ren' : ''}` : ''}`
                            : `${b.guestCount || 1} Guest${(b.guestCount || 1) > 1 ? 's' : ''}`
                        }
                      </div>
                    </td>

                    <td className="res-table-td">
                      <div className="res-prop-title">{b.checkIn} &rarr; {b.checkOut}</div>
                      {(() => {
                        if (isCancelled || isNoShow || isCheckedOut) {
                          return null;
                        }

                        const { checkIn: bIn, checkOut: bOut } = getBookingDates(b);

                        if (isCheckedIn) {
                          if (bOut === todayStr) {
                            return (
                              <div style={{ marginTop: 4 }}>
                                <span className="res-activity-tag departing">Departing Today</span>
                              </div>
                            );
                          }
                          return (
                            <div style={{ marginTop: 4 }}>
                              <span className="res-activity-tag inhouse">In-House</span>
                            </div>
                          );
                        }

                        if (bIn === todayStr) {
                          return (
                            <div style={{ marginTop: 4 }}>
                              <span className="res-activity-tag arriving">Arriving Today</span>
                            </div>
                          );
                        }
                        if (bIn && bIn < todayStr) {
                          return (
                            <div style={{ marginTop: 4 }}>
                              <span className="res-activity-tag arriving" style={{ background: '#FEF2F2', color: '#DC2626', borderColor: '#FECACA' }}>
                                Late Arrival
                              </span>
                            </div>
                          );
                        }
                        return null;
                      })()}
                    </td>

                    <td className="res-table-td">
                      <strong className="res-ref-title">&#8377;{folio.totalFolio.toLocaleString('en-IN')}</strong>
                      {isCancelled ? (
                        isRefunded ? (
                          <div style={{ marginTop: 4 }}>
                            <span className="res-due-tag" style={{ background: '#F0FDF4', color: '#15803D', borderColor: '#BBF7D0' }}>
                              Refunded: &#8377;{collectedAmount.toLocaleString('en-IN')}
                            </span>
                          </div>
                        ) : collectedAmount > 0 ? (
                          <div style={{ marginTop: 4 }}>
                            <span className="res-due-tag" style={{ background: '#EFF6FF', color: '#1D4ED8', borderColor: '#BFDBFE' }}>
                              Paid: &#8377;{collectedAmount.toLocaleString('en-IN')}
                            </span>
                          </div>
                        ) : (
                          <div style={{ marginTop: 4 }}>
                            <span className="res-sub-text" style={{ fontStyle: 'italic' }}>No Dues (Cancelled)</span>
                          </div>
                        )
                      ) : folio.balanceDue > 0 ? (
                        <div className="res-due-wrapper">
                          <span className="res-due-tag">Due: &#8377;{folio.balanceDue.toLocaleString('en-IN')}</span>
                          <button
                            type="button"
                            className="res-mark-paid-btn"
                            onClick={() => onMarkPaid(b, folio)}
                          >
                            Mark Paid
                          </button>
                        </div>
                      ) : isRefunded ? (
                        <div style={{ marginTop: 4 }}>
                          <span className="res-due-tag" style={{ background: '#F0FDF4', color: '#15803D', borderColor: '#BBF7D0' }}>
                            Refunded
                          </span>
                        </div>
                      ) : (
                        <span className="res-paid-tag">Paid in Full</span>
                      )}
                    </td>

                    <td className="res-table-td">
                      {b.status === RESERVATION_STATUS.CHECKED_IN && (
                        <span className="res-badge res-badge-checkedin">Checked In</span>
                      )}
                      {b.status === RESERVATION_STATUS.CHECKED_OUT && (
                        <span className="res-badge res-badge-checkedout">Checked Out</span>
                      )}
                      {b.status === RESERVATION_STATUS.NO_SHOW && (
                        <span className="res-badge res-badge-noshow">No-Show</span>
                      )}
                      {isCancelled && (
                        <span 
                          className="res-badge res-badge-cancelled" 
                          title={b.notes ? `Cancellation Reason:\n${b.notes}` : "Cancelled booking"}
                          style={{ cursor: 'help' }}
                        >
                          Cancelled
                        </span>
                      )}
                      {(b.status === RESERVATION_STATUS.CONFIRMED || b.status === "confirmed" || !b.status) && !isCancelled && (
                        <span className="res-badge res-badge-confirmed">Confirmed</span>
                      )}
                    </td>

                    <td className="res-table-td res-actions-cell">
                      <div className="res-actions-wrapper">
                        <button
                          type="button"
                          className="res-btn res-btn-outline res-btn-sm"
                          onClick={() => onViewVoucher(b)}
                        >
                          Voucher
                        </button>

                        <div className={`res-menu-container ${isOpen ? 'is-open' : ''}`}>
                          <button
                            type="button"
                            className="res-dots-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(openMenuId === b.id ? null : b.id);
                            }}
                            title="More Actions"
                          >
                            <FiMoreVertical size={16} />
                          </button>

                          {openMenuId === b.id && (
                            <div className="res-dropdown-menu" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                className="res-dropdown-item"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onViewVoucher(b);
                                }}
                              >
                                <FiFileText size={14} /> View Voucher
                              </button>

                              {isCancellable && (
                                <button
                                  type="button"
                                  className="res-dropdown-item res-dropdown-item-danger"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onOpenCancelModal(b);
                                  }}
                                >
                                  <FiXCircle size={14} /> Cancel Booking
                                </button>
                              )}

                              {!isCancelled && folio.balanceDue > 0 && (
                                <button
                                  type="button"
                                  className="res-dropdown-item"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onMarkPaid(b, folio);
                                  }}
                                >
                                  <FiDollarSign size={14} /> Mark Paid
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ═════════════════════════════════════════════════════════
          3. NATIVE MOBILE ACTION BOTTOM SHEET (< 768px)
         ═════════════════════════════════════════════════════════ */}
      {activeSheetBooking && (
        <div className="res-stitch-sheet-backdrop" onClick={() => setActiveSheetBooking(null)}>
          <div className="res-stitch-sheet" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="res-stitch-sheet-drag"></div>
            <div className="res-stitch-sheet-header">
              <div className="res-stitch-sheet-guest">
                <div className="res-mcard-avatar">{(activeSheetBooking.guestName || 'G').charAt(0).toUpperCase()}</div>
                <div className="min-w-0 flex-1">
                  <h3 className="res-stitch-sheet-name truncate">{activeSheetBooking.guestName}</h3>
                  <p className="res-stitch-sheet-sub truncate">
                    {activeSheetBooking.id} • {activeSheetBooking.roomUnit}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="res-stitch-sheet-close"
                onClick={() => setActiveSheetBooking(null)}
                aria-label="Close"
              >
                <FiX size={15} />
              </button>
            </div>

            <div className="res-stitch-sheet-actions">
              <button
                type="button"
                className="res-stitch-sheet-item"
                onClick={() => {
                  const tgt = activeSheetBooking;
                  setActiveSheetBooking(null);
                  onViewVoucher(tgt);
                }}
              >
                <div className="res-stitch-sheet-icon slate">
                  <FiFileText size={16} />
                </div>
                <div className="res-stitch-sheet-item-text">
                  <strong>View Booking Voucher &amp; Bill</strong>
                  <span>Print or review guest receipt</span>
                </div>
                <FiChevronRight size={16} className="res-stitch-sheet-arrow" />
              </button>

              {(() => {
                const tgtFolio = calculateFolio(activeSheetBooking, mealOrders, taxSettings);
                const isTargetCancelled = activeSheetBooking.status === 'cancelled' || activeSheetBooking.status === RESERVATION_STATUS.CANCELLED;
                if (!isTargetCancelled && tgtFolio.balanceDue > 0) {
                  return (
                    <button
                      type="button"
                      className="res-stitch-sheet-item"
                      onClick={() => {
                        const tgt = activeSheetBooking;
                        setActiveSheetBooking(null);
                        onMarkPaid(tgt, tgtFolio);
                      }}
                    >
                      <div className="res-stitch-sheet-icon green">
                        <FiDollarSign size={16} />
                      </div>
                      <div className="res-stitch-sheet-item-text">
                        <strong>Mark Paid in Full</strong>
                        <span>Settle remaining balance of &#8377;{tgtFolio.balanceDue.toLocaleString('en-IN')}</span>
                      </div>
                      <FiChevronRight size={16} className="res-stitch-sheet-arrow" />
                    </button>
                  );
                }
                return null;
              })()}

              {activeSheetBooking.guestPhone && (
                <button
                  type="button"
                  className="res-stitch-sheet-item"
                  onClick={() => {
                    const clean = activeSheetBooking.guestPhone.replace(/[^\d]/g, '');
                    setActiveSheetBooking(null);
                    window.open(`https://wa.me/${clean}?text=Hello%20${encodeURIComponent(activeSheetBooking.guestName || '')},%20regarding%20your%20stay...`, '_blank');
                  }}
                >
                  <div className="res-stitch-sheet-icon whatsapp">
                    <FiMessageSquare size={16} />
                  </div>
                  <div className="res-stitch-sheet-item-text">
                    <strong>Chat on WhatsApp</strong>
                    <span>Direct message {activeSheetBooking.guestPhone}</span>
                  </div>
                  <FiChevronRight size={16} className="res-stitch-sheet-arrow" />
                </button>
              )}

              {activeSheetBooking.guestPhone && (
                <button
                  type="button"
                  className="res-stitch-sheet-item"
                  onClick={() => {
                    const clean = activeSheetBooking.guestPhone.replace(/[^\d]/g, '');
                    setActiveSheetBooking(null);
                    window.open(`tel:${clean}`, '_self');
                  }}
                >
                  <div className="res-stitch-sheet-icon blue">
                    <FiPhone size={16} />
                  </div>
                  <div className="res-stitch-sheet-item-text">
                    <strong>Call Guest Directly</strong>
                    <span>Phone: {activeSheetBooking.guestPhone}</span>
                  </div>
                  <FiChevronRight size={16} className="res-stitch-sheet-arrow" />
                </button>
              )}

              {(() => {
                const isTargetCancelled = activeSheetBooking.status === 'cancelled' || activeSheetBooking.status === RESERVATION_STATUS.CANCELLED;
                const isTargetCheckedOut = activeSheetBooking.status === 'checkedout' || activeSheetBooking.status === RESERVATION_STATUS.CHECKED_OUT;
                const isTargetNoShow = activeSheetBooking.status === 'no_show' || activeSheetBooking.status === RESERVATION_STATUS.NO_SHOW;
                const isTargetCancellable = !isTargetCancelled && !isTargetCheckedOut && !isTargetNoShow;
                if (isTargetCancellable) {
                  return (
                    <button
                      type="button"
                      className="res-stitch-sheet-item danger"
                      onClick={() => {
                        const tgt = activeSheetBooking;
                        setActiveSheetBooking(null);
                        onOpenCancelModal(tgt);
                      }}
                    >
                      <div className="res-stitch-sheet-icon red">
                        <FiXCircle size={16} />
                      </div>
                      <div className="res-stitch-sheet-item-text">
                        <strong>Cancel Reservation</strong>
                        <span>Process cancellation, retention fee &amp; refund</span>
                      </div>
                      <FiChevronRight size={16} className="res-stitch-sheet-arrow" />
                    </button>
                  );
                }
                return null;
              })()}
            </div>

            <div className="res-stitch-sheet-footer">
              <button
                type="button"
                className="res-stitch-sheet-dismiss"
                onClick={() => setActiveSheetBooking(null)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

