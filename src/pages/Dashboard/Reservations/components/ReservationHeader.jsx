import React from 'react';
import { FiPlus, FiUsers } from 'react-icons/fi';

export default function ReservationHeader({ onOpenCrm, onOpenNewRes }) {
  const formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });

  return (
    <>
      {/* ── 1. NATIVE MOBILE APP HEADER (< 768px - Stitch Layout) ── */}
      <div className="res-stitch-header">
        <div className="res-stitch-title-row">
          <div>
            <h1 className="res-stitch-main-title">Reservations</h1>
            <p className="res-stitch-date-sub">{formattedToday}</p>
          </div>
          <div className="res-stitch-live-badge">
            <span className="res-stitch-live-dot"></span>
            <span>Live Bookings</span>
          </div>
        </div>

        {/* Quick Actions Row */}
        <div className="res-stitch-actions-row">
          <button
            type="button"
            className="res-stitch-btn-primary"
            onClick={onOpenNewRes}
          >
            <FiPlus size={15} />
            <span>New Reservation</span>
          </button>
          <button
            type="button"
            className="res-stitch-btn-crm"
            onClick={onOpenCrm}
            title="Open Guests CRM"
          >
            <FiUsers size={14} />
            <span>Guests CRM</span>
          </button>
        </div>
      </div>

      {/* ── 2. DESKTOP & LAPTOP HEADER (>= 769px) ── */}
      <div className="res-header-bar res-desktop-header">
        <div className="res-header-title-group">
          <h2 className="res-header-title">Reservations</h2>
          <p className="res-header-subtitle">
            Manage guest bookings, check-in status, and payment receipts across channels.
          </p>
        </div>
        <div className="res-header-actions">
          <button
            type="button"
            className="res-btn res-btn-outline"
            onClick={onOpenCrm}
          >
            <FiUsers size={14} /> Guests CRM
          </button>
          <button
            type="button"
            className="res-btn res-btn-primary"
            onClick={onOpenNewRes}
          >
            <FiPlus size={14} /> New Reservation
          </button>
        </div>
      </div>
    </>
  );
}
