import React from 'react';
import { 
  FiHome, 
  FiUser, 
  FiCamera, 
  FiTool, 
  FiCheckCircle, 
  FiClock, 
  FiAlertCircle,
  FiCheckSquare,
  FiArrowRight,
  FiZap,
  FiArrowUpRight,
  FiRefreshCw
} from 'react-icons/fi';
import { LuBedDouble } from 'react-icons/lu';

export default function RoomCard({
  room,
  onOpenUpdate,
  onOpenMaintenance,
  onViewPhotoProof
}) {
  const {
    name = 'Room',
    propertyName = 'Property',
    category = 'Standard',
    cleaningStatus = 'DIRTY',
    occupancyStatus = 'Vacant',
    currentGuest,
    isUrgentTurnover,
    isReadyForCheckin,
    isDepartingToday,
    isCheckedOutToday,
    isArrivingToday,
    assignedTo,
    priority = 'NORMAL',
    taskType = 'TURNOVER',
    photoProofUrl,
    cleanedBy,
    lastCleanedAt,
    maintenanceIssue,
    maintenanceSeverity,
    checklist
  } = room;

  const isOutOfOrder = cleaningStatus === 'OUT_OF_ORDER' || Boolean(maintenanceIssue);

  // Status Badge Metadata
  const getStatusBadge = () => {
    if (isOutOfOrder) {
      return {
        label: 'Out of Order',
        shortLabel: 'Out of Order',
        className: 'badge-ooo',
        stitchClass: 'ooo',
        dotClass: 'dot-maintenance'
      };
    }
    if (cleaningStatus === 'IN_PROGRESS') {
      return {
        label: 'Cleaning in Progress',
        shortLabel: 'In Cleaning',
        className: 'badge-progress',
        stitchClass: 'progress',
        dotClass: 'dot-progress'
      };
    }
    if (isReadyForCheckin || cleaningStatus === 'CLEAN' || cleaningStatus === 'INSPECTED') {
      return {
        label: 'Ready for Arrival',
        shortLabel: 'Ready',
        className: 'badge-ready',
        stitchClass: 'ready',
        dotClass: 'dot-ready'
      };
    }
    // Dirty / Turnover
    if (isCheckedOutToday) {
      return {
        label: 'Turnover Needed (Departed)',
        shortLabel: 'Departed',
        className: 'badge-dirty',
        stitchClass: 'dirty',
        dotClass: 'dot-dirty'
      };
    }
    if (isDepartingToday) {
      return {
        label: 'Turnover Needed (Due Out)',
        shortLabel: 'Due Out',
        className: 'badge-dirty',
        stitchClass: 'dirty',
        dotClass: 'dot-dirty'
      };
    }
    return {
      label: 'Turnover Needed',
      shortLabel: 'Turnover',
      className: 'badge-dirty',
      stitchClass: 'dirty',
      dotClass: 'dot-dirty'
    };
  };

  const statusBadge = getStatusBadge();

  const completedChecklistCount = Array.isArray(checklist)
    ? checklist.filter(i => i.completed).length
    : checklist && typeof checklist === 'object'
      ? Object.values(checklist).filter(Boolean).length
      : 0;

  const totalChecklistCount = Array.isArray(checklist)
    ? checklist.length
    : 2;

  // Formatted task display
  const formattedTask = (taskType || 'Turnover')
    .replace('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, l => l.toUpperCase());

  // Staff initials helper
  const getStaffInitials = (staffName) => {
    if (!staffName) return '—';
    const parts = staffName.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return staffName.slice(0, 2).toUpperCase();
  };

  // Occupancy tag label
  const getOccupancyTag = () => {
    if (isCheckedOutToday) return { text: 'Departed', type: 'departed' };
    if (isDepartingToday) return { text: 'Due Out', type: 'dueout' };
    if (isArrivingToday) return { text: 'Arrival Due', type: 'arriving' };
    if (occupancyStatus.includes('Stayover')) return { text: 'Stayover', type: 'stayover' };
    return { text: 'Vacant', type: 'vacant' };
  };

  const occTag = getOccupancyTag();

  return (
    <>
      {/* ═════════════════════════════════════════════════════════
          1. NATIVE MOBILE APP PWA CARD (< 768px - Stitch Layout)
         ═════════════════════════════════════════════════════════ */}
      <article className={`hk-stitch-card ${isUrgentTurnover ? 'urgent-border' : ''} ${isOutOfOrder ? 'ooo-border' : ''}`}>
        {/* Top Row: Room Unit + Category + Status Badge */}
        <div className="hk-stitch-card-top">
          <div className="hk-stitch-top-left">
            <span className="hk-stitch-category-chip">
              <LuBedDouble size={12} />
              <span>{category}</span>
            </span>
            <span className="hk-stitch-unit-ref">{name}</span>
            <span className={`hk-stitch-occ-tag ${occTag.type}`}>{occTag.text}</span>
          </div>

          <div className="hk-stitch-top-right">
            <span className={`hk-stitch-status-badge ${statusBadge.stitchClass}`}>
              <span className="hk-stitch-status-dot"></span>
              {statusBadge.shortLabel}
            </span>
          </div>
        </div>

        {/* Middle Row: Caretaker Assignment + Operational Details */}
        <div className="hk-stitch-card-mid">
          <div className="hk-stitch-staff-left">
            <div className="hk-stitch-avatar">
              {getStaffInitials(assignedTo || cleanedBy)}
            </div>
            <div className="hk-stitch-staff-details">
              <div className="hk-stitch-name-line">
                <h3 className="hk-stitch-staff-name">
                  {assignedTo ? assignedTo : cleanedBy ? `Cleaned by ${cleanedBy}` : 'Unassigned Caretaker'}
                </h3>
                {priority === 'RUSH' && (
                  <span className="hk-stitch-rush-tag">
                    <FiZap size={10} /> RUSH
                  </span>
                )}
              </div>
              <p className="hk-stitch-sub-line">
                <span>{formattedTask}</span>
                {lastCleanedAt && !['DIRTY', 'OUT_OF_ORDER'].includes(cleaningStatus) && (
                  <span> &bull; Cleaned {new Date(lastCleanedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                )}
                {checklist && (
                  <span> &bull; SOP {completedChecklistCount}/{totalChecklistCount}</span>
                )}
              </p>
            </div>
          </div>

          {photoProofUrl && (
            <button
              type="button"
              className="hk-stitch-photo-btn"
              onClick={() => onViewPhotoProof(room)}
              title="View verified turnover photos"
            >
              <FiCamera size={14} />
              <span>Proof</span>
            </button>
          )}
        </div>

        {/* Defect / Maintenance banner if active */}
        {maintenanceIssue && (
          <div className="hk-stitch-defect-box">
            <FiTool size={12} className="hk-stitch-defect-icon" />
            <div className="hk-stitch-defect-text">
              <strong>Defect ({maintenanceSeverity || 'MODERATE'}):</strong> {maintenanceIssue}
            </div>
          </div>
        )}

        {/* Bottom Action Row: Touch-friendly tactile buttons */}
        <div className="hk-stitch-card-bot">
          {isOutOfOrder ? (
            <>
              <button
                type="button"
                className="hk-stitch-btn-primary resolve"
                onClick={() => onOpenMaintenance(room)}
              >
                <FiTool size={14} />
                <span>Resolve Defect</span>
              </button>
              <button
                type="button"
                className="hk-stitch-btn-secondary"
                onClick={() => onOpenUpdate(room)}
              >
                <FiCheckSquare size={13} />
                <span>Log Status</span>
              </button>
            </>
          ) : (cleaningStatus === 'CLEAN' || cleaningStatus === 'INSPECTED' || isReadyForCheckin) ? (
            <>
              <div className="hk-stitch-ready-chip">
                <FiCheckCircle size={14} color="#16a34a" />
                <span>Ready for Guest</span>
              </div>
              <button
                type="button"
                className="hk-stitch-btn-secondary reclean"
                onClick={() => onOpenUpdate(room)}
                title="Mark room for re-cleaning"
              >
                <FiRefreshCw size={13} />
                <span>Update</span>
              </button>
              <button
                type="button"
                className="hk-stitch-btn-defect-mini"
                onClick={() => onOpenMaintenance(room)}
                title="Report defect"
              >
                <FiTool size={13} />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="hk-stitch-btn-primary"
                onClick={() => onOpenUpdate(room)}
              >
                <FiCheckCircle size={14} className="hk-stitch-btn-icon-green" />
                <span>{cleaningStatus === 'IN_PROGRESS' ? 'Complete & Ready' : 'Clean & Inspect'}</span>
              </button>

              <button
                type="button"
                className="hk-stitch-btn-secondary"
                onClick={() => onOpenMaintenance(room)}
                title="Report defect or issue"
              >
                <FiTool size={13} />
                <span>Defect</span>
              </button>
            </>
          )}
        </div>
      </article>

      {/* ═════════════════════════════════════════════════════════
          2. DESKTOP & LAPTOP OPERATIONAL CARD (>= 769px)
         ═════════════════════════════════════════════════════════ */}
      <article className={`hk-card hk-desktop-card ${isUrgentTurnover ? 'is-urgent' : ''} ${isOutOfOrder ? 'is-ooo' : ''}`}>
        {/* 1. TOP HEADER */}
        <header className="hk-card-head">
          <div className="hk-card-title-group">
            <h3 className="hk-card-unit">{name}</h3>
            <span className="hk-card-sub">
              {propertyName} &bull; {category}
            </span>
          </div>

          <span className={`hk-badge ${statusBadge.className}`}>
            <span className={`hk-badge-dot ${statusBadge.dotClass}`} />
            {statusBadge.label}
          </span>
        </header>

        {/* 2. OPERATIONAL BODY */}
        <div className="hk-card-body">
          {/* OCCUPANCY ROW */}
          <div className="hk-info-row">
            <span className="hk-info-label">Occupancy</span>
            <div className="hk-occupancy-tag">
              {isCheckedOutToday ? (
                <span className="hk-occ-status occ-departed">
                  Departed: <strong>{currentGuest || 'Guest'}</strong> (Checked Out)
                </span>
              ) : isDepartingToday ? (
                <span className="hk-occ-status occ-departing">
                  Departing Today: <strong>{currentGuest || 'Guest'}</strong> (Due Out)
                </span>
              ) : isArrivingToday ? (
                <span className="hk-occ-status occ-arriving">
                  Arrival Expected: <strong>{currentGuest || 'Guest'}</strong>
                </span>
              ) : occupancyStatus.includes('Stayover') ? (
                <span className="hk-occ-status occ-stayover">
                  In-House Stayover: <strong>{currentGuest || 'Guest'}</strong>
                </span>
              ) : (
                <span className="hk-occ-status occ-vacant">
                  Vacant Unit
                </span>
              )}
            </div>
          </div>

          {/* TASK & PRIORITY ROW */}
          <div className="hk-info-row">
            <span className="hk-info-label">Task</span>
            <div className="hk-task-wrap">
              <span className="hk-task-name">{formattedTask}</span>
              <span className={`hk-prio-pill prio-${(priority || 'NORMAL').toLowerCase()}`}>
                {priority === 'RUSH' && <FiZap size={10} />}
                <span>{priority}</span>
              </span>
            </div>
          </div>

          {/* STAFF ASSIGNMENT ROW */}
          <div className="hk-info-row">
            <span className="hk-info-label">Caretaker</span>
            <div className="hk-staff-pill">
              <span className="hk-staff-avatar">{getStaffInitials(assignedTo)}</span>
              <span className="hk-staff-name">{assignedTo || 'Unassigned'}</span>
            </div>
          </div>

          {/* VERIFIED AUDIT PROOF BADGE (IF CAPTURED) */}
          {photoProofUrl && (
            <button 
              type="button"
              className="hk-photo-audit-btn"
              onClick={() => onViewPhotoProof(room)}
              title="Inspect verified turnover photos"
            >
              <div className="hk-photo-audit-left">
                <FiCamera size={13} />
                <span>Verified Dual Photos</span>
              </div>
              <span className="hk-photo-audit-link">View Proof <FiArrowUpRight size={11} /></span>
            </button>
          )}

          {/* SOP CHECKLIST PROGRESS BADGE */}
          {checklist && (
            <div className="hk-checklist-tag">
              <FiCheckSquare size={12} color="#16a34a" />
              <span>SOP Checklist: <strong>{completedChecklistCount}/{totalChecklistCount}</strong> Items Verified</span>
            </div>
          )}

          {/* MAINTENANCE DEFECT ALERT */}
          {maintenanceIssue && (
            <div className="hk-defect-alert">
              <FiTool size={12} />
              <div className="hk-defect-info">
                <strong>Defect ({maintenanceSeverity || 'MODERATE'}):</strong> {maintenanceIssue}
              </div>
            </div>
          )}
        </div>

        {/* 3. CARD ACTIONS FOOTER */}
        <footer className="hk-card-actions">
          <button
            type="button"
            className="hk-btn-act hk-btn-act-primary"
            onClick={() => onOpenUpdate(room)}
          >
            <FiCheckCircle size={13} /> Update / Clean
          </button>

          <button
            type="button"
            className="hk-btn-act hk-btn-act-secondary"
            onClick={() => onOpenMaintenance(room)}
            title="Report room defect or resolve maintenance"
          >
            <FiTool size={13} /> Maintenance
          </button>
        </footer>
      </article>
    </>
  );
}
