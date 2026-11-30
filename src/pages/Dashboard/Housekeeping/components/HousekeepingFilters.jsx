import React from 'react';
import { FiSearch, FiGrid, FiList, FiX, FiCheckSquare, FiAlertTriangle, FiClock } from 'react-icons/fi';

export default function HousekeepingFilters({
  stats,
  properties = [],
  selectedPropertyId = 'all',
  onPropertyChange,
  statusFilter = 'all',
  onStatusFilterChange,
  searchQuery = '',
  onSearchChange,
  viewMode = 'grid',
  onViewModeChange
}) {
  const {
    total = 0,
    readyForCheckin = 0,
    dirty = 0,
    inProgress = 0,
    outOfOrder = 0
  } = stats || {};

  return (
    <>
      {/* ── 1. NATIVE MOBILE APP HORIZONTAL FILTER BAR (< 768px - Stitch Layout) ── */}
      <div className="hk-stitch-filter-bar" role="tablist" aria-label="Room status filter tabs">
        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === 'all'}
          className={`hk-stitch-filter-chip ${statusFilter === 'all' ? 'active' : ''}`}
          onClick={() => onStatusFilterChange('all')}
        >
          <span>All Units</span>
          <span className="hk-stitch-chip-count">({total})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === 'DIRTY'}
          className={`hk-stitch-filter-chip ${statusFilter === 'DIRTY' ? 'active' : ''}`}
          onClick={() => onStatusFilterChange('DIRTY')}
        >
          <span>Turnover</span>
          <span className="hk-stitch-chip-count">({dirty})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === 'IN_PROGRESS'}
          className={`hk-stitch-filter-chip ${statusFilter === 'IN_PROGRESS' ? 'active' : ''}`}
          onClick={() => onStatusFilterChange('IN_PROGRESS')}
        >
          <span>Cleaning</span>
          <span className="hk-stitch-chip-count">({inProgress})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === 'READY'}
          className={`hk-stitch-filter-chip ${statusFilter === 'READY' ? 'active' : ''}`}
          onClick={() => onStatusFilterChange('READY')}
        >
          <span>Ready</span>
          <span className="hk-stitch-chip-count">({readyForCheckin})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === 'OUT_OF_ORDER'}
          className={`hk-stitch-filter-chip alert ${statusFilter === 'OUT_OF_ORDER' ? 'active' : ''}`}
          onClick={() => onStatusFilterChange('OUT_OF_ORDER')}
        >
          <span className="hk-stitch-chip-dot"></span>
          <span>Defects</span>
          <span className="hk-stitch-chip-count">({outOfOrder})</span>
        </button>
      </div>

      {/* ── 2. DESKTOP & LAPTOP TOOLBAR (>= 769px) ── */}
      <div className="hk-toolbar hk-desktop-toolbar">
        <div className="hk-toolbar-left">
          {/* PROPERTY FILTER */}
          <div className="hk-prop-dropdown-wrap">
            <select
              className="hk-property-select"
              value={selectedPropertyId}
              onChange={(e) => onPropertyChange(e.target.value)}
              aria-label="Filter by property"
            >
              <option value="all">All Properties ({properties.length})</option>
              {properties.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* ACTIVE FILTER PILL (WHEN FILTERED) */}
          {statusFilter !== 'all' && (
            <div className="hk-active-filter-badge">
              <span>Filtered: <strong>{statusFilter.replace('_', ' ')}</strong></span>
              <button 
                type="button" 
                className="hk-clear-filter-btn" 
                onClick={() => onStatusFilterChange('all')}
                title="Reset filter to show all"
              >
                <FiX size={12} />
              </button>
            </div>
          )}
        </div>

        <div className="hk-toolbar-right">
          {/* SLEEK SEARCH INPUT */}
          <div className="hk-search-wrap">
            <FiSearch size={13} className="hk-search-icon" />
            <input
              type="text"
              className="hk-search-input"
              placeholder="Search room, guest, staff..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search rooms"
            />
            {searchQuery && (
              <button
                type="button"
                className="hk-search-clear"
                onClick={() => onSearchChange('')}
                title="Clear search"
              >
                <FiX size={12} />
              </button>
            )}
          </div>

          {/* DENSE VIEW MODE TOGGLES */}
          <div className="hk-view-toggles" role="group" aria-label="View layout switcher">
            <button
              type="button"
              className={`hk-view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
              onClick={() => onViewModeChange('grid')}
              title="Card Grid Matrix View"
              aria-label="Grid view"
            >
              <FiGrid size={14} />
            </button>
            <button
              type="button"
              className={`hk-view-btn ${viewMode === 'table' ? 'is-active' : ''}`}
              onClick={() => onViewModeChange('table')}
              title="Operations Table View"
              aria-label="Table view"
            >
              <FiList size={15} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
