import React from 'react';
import { 
  FiAlertTriangle, 
  FiCheckCircle, 
  FiClock, 
  FiAlertCircle, 
  FiTool, 
  FiLayers, 
  FiArrowRight,
  FiZap
} from 'react-icons/fi';

export default function HousekeepingStats({
  stats,
  activeFilter,
  onFilterChange,
  onUrgentClick
}) {
  const {
    total = 0,
    readyForCheckin = 0,
    dirty = 0,
    inProgress = 0,
    outOfOrder = 0,
    urgentTurnovers = 0
  } = stats || {};

  const desktopMetrics = [
    {
      id: 'all',
      label: 'Total Units',
      count: total,
      dotClass: 'dot-neutral'
    },
    {
      id: 'DIRTY',
      label: 'Turnover Needed',
      count: dirty,
      dotClass: 'dot-dirty',
      badge: dirty > 0 ? `${dirty} Due` : null
    },
    {
      id: 'IN_PROGRESS',
      label: 'In Cleaning',
      count: inProgress,
      dotClass: 'dot-progress'
    },
    {
      id: 'READY',
      label: 'Ready for Arrival',
      count: readyForCheckin,
      dotClass: 'dot-ready'
    },
    {
      id: 'OUT_OF_ORDER',
      label: 'Out of Order',
      count: outOfOrder,
      dotClass: 'dot-maintenance'
    }
  ];

  return (
    <div className="hk-stats-wrapper">
      {/* ── URGENT RUSH ALERT STRIP (SAME-DAY ARRIVAL REQUIRES IMMEDIATE TURNOVER) ── */}
      {urgentTurnovers > 0 && (
        <div className="hk-rush-strip">
          <div className="hk-rush-left">
            <span className="hk-rush-badge">
              <FiZap size={10} /> RUSH PRIORITY
            </span>
            <span className="hk-rush-text">
              <strong>{urgentTurnovers} incoming guest arrival{urgentTurnovers > 1 ? 's' : ''}</strong> scheduled today for uncleaned rooms. Immediate turnover required.
            </span>
          </div>
          <button
            type="button"
            className="hk-rush-btn"
            onClick={onUrgentClick}
          >
            <span>View Rush</span> <FiArrowRight size={12} />
          </button>
        </div>
      )}

      {/* ── 1. NATIVE MOBILE APP MICRO-METRIC STAT CARDS (< 768px - Stitch Layout) ── */}
      <div className="hk-stitch-kpis">
        {/* Turnover Needed */}
        <button
          type="button"
          className={`hk-stitch-kpi ${activeFilter === 'DIRTY' ? 'active' : ''}`}
          onClick={() => onFilterChange(activeFilter === 'DIRTY' ? 'all' : 'DIRTY')}
        >
          <div className="hk-stitch-kpi-left">
            <span className="hk-stitch-kpi-num dirty">{dirty}</span>
            <span className="hk-stitch-kpi-label">Turnover</span>
          </div>
          {dirty > 0 && (
            <span className="hk-stitch-pending-pill amber">
              {dirty} Due
            </span>
          )}
        </button>

        {/* In Cleaning */}
        <button
          type="button"
          className={`hk-stitch-kpi ${activeFilter === 'IN_PROGRESS' ? 'active' : ''}`}
          onClick={() => onFilterChange(activeFilter === 'IN_PROGRESS' ? 'all' : 'IN_PROGRESS')}
        >
          <div className="hk-stitch-kpi-left">
            <span className="hk-stitch-kpi-num progress">{inProgress}</span>
            <span className="hk-stitch-kpi-label">In Progress</span>
          </div>
          {inProgress > 0 && (
            <span className="hk-stitch-pending-pill blue">
              Active
            </span>
          )}
        </button>

        {/* Ready for Arrival */}
        <button
          type="button"
          className={`hk-stitch-kpi ${activeFilter === 'READY' ? 'active' : ''}`}
          onClick={() => onFilterChange(activeFilter === 'READY' ? 'all' : 'READY')}
        >
          <div className="hk-stitch-kpi-left">
            <span className="hk-stitch-kpi-num ready">{readyForCheckin}</span>
            <span className="hk-stitch-kpi-label">Ready</span>
          </div>
          {readyForCheckin > 0 && (
            <span className="hk-stitch-pending-pill emerald">
              Clean
            </span>
          )}
        </button>

        {/* Out of Order / Maintenance */}
        <button
          type="button"
          className={`hk-stitch-kpi ${activeFilter === 'OUT_OF_ORDER' ? 'active' : ''}`}
          onClick={() => onFilterChange(activeFilter === 'OUT_OF_ORDER' ? 'all' : 'OUT_OF_ORDER')}
        >
          <div className="hk-stitch-kpi-left">
            <span className="hk-stitch-kpi-num ooo">{outOfOrder}</span>
            <span className="hk-stitch-kpi-label">Defects</span>
          </div>
          {outOfOrder > 0 && (
            <span className="hk-stitch-pending-pill rose">
              {outOfOrder} Issue{outOfOrder > 1 ? 's' : ''}
            </span>
          )}
        </button>
      </div>

      {/* ── 2. DESKTOP & LAPTOP METRIC STRIP (>= 769px) ── */}
      <div className="hk-metric-strip hk-desktop-metrics" role="tablist" aria-label="Housekeeping Status Metrics">
        {desktopMetrics.map(m => {
          const isActive = activeFilter === m.id;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`hk-metric-cell ${isActive ? 'is-active' : ''}`}
              onClick={() => onFilterChange(m.id)}
            >
              <div className="hk-metric-header">
                <span className={`hk-metric-dot ${m.dotClass}`} />
                <span className="hk-metric-label">{m.label}</span>
                {m.badge && <span className="hk-metric-badge">{m.badge}</span>}
              </div>
              <div className="hk-metric-num">{m.count}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
