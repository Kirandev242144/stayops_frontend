import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  FiRefreshCw, 
  FiPlus, 
  FiCheckSquare,
  FiHome,
  FiTool,
  FiArrowLeft,
  FiSearch,
  FiX
} from 'react-icons/fi';
import { 
  loadHousekeepingHubData, 
  updateRoomCleaningStatus, 
  reportRoomMaintenance, 
  resolveRoomMaintenance 
} from './housekeepingService';
import HousekeepingStats from './components/HousekeepingStats';
import HousekeepingFilters from './components/HousekeepingFilters';
import RoomCard from './components/RoomCard';
import RoomOperationsTable from './components/RoomOperationsTable';
import UpdateRoomStatusModal from './components/UpdateRoomStatusModal';
import MaintenanceModal from './components/MaintenanceModal';
import PhotoAuditModal from './components/PhotoAuditModal';
import { useWebSocketContext } from '../../../context/WebSocketContext';
import { toast } from 'react-toastify';
import './Housekeeping.css';

export default function Housekeeping({ onBack }) {
  const { subscribe } = useWebSocketContext();

  const [properties, setProperties] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & View Mode
  const [selectedPropertyId, setSelectedPropertyId] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  // Modal Targets
  const [activeUpdateRoom, setActiveUpdateRoom] = useState(null);
  const [activeMaintenanceRoom, setActiveMaintenanceRoom] = useState(null);
  const [activePhotoAuditRoom, setActivePhotoAuditRoom] = useState(null);

  // Formatted date string for native mobile PWA header
  const formattedToday = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    });
  }, []);

  // 1. Load Data
  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsLoading(true);
    setError(null);
    try {
      const data = await loadHousekeepingHubData(selectedPropertyId);
      setProperties(data.properties || []);
      setRooms(data.rooms || []);
      setTeamMembers(data.teamMembers || []);
    } catch (err) {
      console.error('Failed to load housekeeping data:', err);
      setError('Could not load housekeeping data. Please check connection.');
    } finally {
      if (!isSilent) setIsLoading(false);
    }
  }, [selectedPropertyId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // 2. Real-time WebSocket Listeners & Automatic Sync
  useEffect(() => {
    // Real-time WebSocket subscriptions
    const unsubHk = subscribe('HOUSEKEEPING', () => {
      loadData(true);
    });

    const unsubFrontdesk = subscribe('FRONTDESK', () => {
      loadData(true);
    });

    const unsubReservations = subscribe('RESERVATIONS', () => {
      loadData(true);
    });

    const unsubBookingUpdated = subscribe('BOOKING_UPDATED', () => {
      loadData(true);
    });

    const unsubRooms = subscribe('ROOMS', () => {
      loadData(true);
    });

    // Auto-sync on window focus & mobile app foregrounding (e.g. after camera snap or tab switch)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadData(true);
      }
    };
    const handleFocus = () => {
      loadData(true);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    // Silent background sync interval (15s) as a resilient safeguard against dropped network frames
    const intervalId = setInterval(() => {
      loadData(true);
    }, 15000);

    return () => {
      if (unsubHk) unsubHk();
      if (unsubFrontdesk) unsubFrontdesk();
      if (unsubReservations) unsubReservations();
      if (unsubBookingUpdated) unsubBookingUpdated();
      if (unsubRooms) unsubRooms();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      clearInterval(intervalId);
    };
  }, [subscribe, loadData]);

  // 3. Computed KPI Stats (Accurate to Hotel Operational Reality)
  const stats = useMemo(() => {
    let readyForCheckin = 0;
    let dirty = 0;
    let inProgress = 0;
    let outOfOrder = 0;
    let urgentTurnovers = 0;

    rooms.forEach(r => {
      const st = r.cleaningStatus;
      if (st === 'OUT_OF_ORDER' || r.maintenanceIssue) {
        outOfOrder++;
      } else if (st === 'IN_PROGRESS') {
        inProgress++;
      } else if (r.isReadyForCheckin) {
        readyForCheckin++;
      } else if (st === 'DIRTY') {
        dirty++;
      } else if (st === 'CLEAN' || st === 'INSPECTED') {
        // Clean but occupied (stayover clean)
        readyForCheckin++;
      } else {
        dirty++;
      }

      if (r.isUrgentTurnover) urgentTurnovers++;
    });

    return {
      total: rooms.length,
      readyForCheckin,
      dirty,
      inProgress,
      outOfOrder,
      urgentTurnovers
    };
  }, [rooms]);

  // 4. Filtered Room List
  const filteredRooms = useMemo(() => {
    return rooms.filter(room => {
      // Status Filter
      if (statusFilter !== 'all') {
        if (statusFilter === 'OUT_OF_ORDER') {
          if (room.cleaningStatus !== 'OUT_OF_ORDER' && !room.maintenanceIssue) return false;
        } else if (statusFilter === 'READY') {
          if (!room.isReadyForCheckin && room.cleaningStatus !== 'CLEAN' && room.cleaningStatus !== 'INSPECTED') return false;
        } else if (statusFilter === 'DIRTY') {
          if (room.cleaningStatus !== 'DIRTY') return false;
        } else if (statusFilter === 'IN_PROGRESS') {
          if (room.cleaningStatus !== 'IN_PROGRESS') return false;
        } else if (room.cleaningStatus !== statusFilter) {
          return false;
        }
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = (room.name || '').toLowerCase().includes(q);
        const matchesProp = (room.propertyName || '').toLowerCase().includes(q);
        const matchesStaff = (room.assignedTo || '').toLowerCase().includes(q);
        const matchesGuest = (room.currentGuest || '').toLowerCase().includes(q);
        if (!matchesName && !matchesProp && !matchesStaff && !matchesGuest) {
          return false;
        }
      }

      return true;
    });
  }, [rooms, statusFilter, searchQuery]);

  // 5. Handlers
  const handleUpdateStatusSubmit = async (payload) => {
    try {
      await updateRoomCleaningStatus(payload);
      toast.success(`Housekeeping status for ${payload.roomName || payload.roomId} updated successfully!`);
      await loadData(true);
    } catch (err) {
      toast.error(err.message || 'Failed to update room status');
      throw err;
    }
  };

  const handleReportMaintenanceSubmit = async (payload) => {
    try {
      await reportRoomMaintenance(payload);
      toast.success(`Maintenance issue reported for room ${payload.roomId}`);
      await loadData(true);
    } catch (err) {
      toast.error(err.message || 'Failed to report maintenance');
      throw err;
    }
  };

  const handleResolveMaintenanceSubmit = async (payload) => {
    try {
      await resolveRoomMaintenance(payload);
      toast.success(`Maintenance resolved for room ${payload.roomId}`);
      await loadData(true);
    } catch (err) {
      toast.error(err.message || 'Failed to resolve maintenance');
      throw err;
    }
  };

  return (
    <div className="hk-hub-container">
      {/* ── 1. NATIVE MOBILE APP HEADER (< 768px - Stitch Layout) ── */}
      <div className="hk-stitch-header">
        <div className="hk-stitch-title-row">
          <div className="hk-stitch-title-left">
            {onBack && (
              <button
                type="button"
                className="hk-stitch-back-btn"
                onClick={onBack}
                title="Return to Front Desk"
              >
                <FiArrowLeft size={16} />
              </button>
            )}
            <div>
              <h1 className="hk-stitch-main-title">Housekeeping</h1>
              <p className="hk-stitch-date-sub">{formattedToday}</p>
            </div>
          </div>

          <div className="hk-stitch-live-badge" title="Real-time WebSocket connected and auto-syncing">
            <span className="hk-stitch-live-dot"></span>
            <span>Live</span>
          </div>
        </div>

        {/* Mobile Search & Property Selector Row */}
        <div className="hk-stitch-search-row">
          <div className="hk-stitch-search-box">
            <FiSearch className="hk-stitch-search-icon" size={14} />
            <input
              type="search"
              placeholder="Search room, guest, staff..."
              className="hk-stitch-search-input"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="hk-stitch-clear-btn"
                onClick={() => setSearchQuery('')}
              >
                <FiX size={12} />
              </button>
            )}
          </div>

          {properties.length > 1 && (
            <select
              className="hk-stitch-prop-select"
              value={selectedPropertyId}
              onChange={(e) => setSelectedPropertyId(e.target.value)}
              aria-label="Filter by property"
            >
              <option value="all">All Properties</option>
              {properties.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* ── 2. DESKTOP HEADER (>= 769px) ── */}
      <header className="hk-header hk-desktop-header">
        <div className="hk-header-titles">
          <div className="hk-title-row">
            <h1 className="hk-title">Housekeeping</h1>
            <div className="hk-live-pill">
              <span className="hk-live-dot"></span>
              <span>Live Updates</span>
            </div>
          </div>
          <p className="hk-subtitle">
            Real-time room turnovers, staff task assignments &amp; inspection readiness.
          </p>
        </div>

        <div className="hk-header-actions">
          {onBack && (
            <button
              type="button"
              className="hk-btn hk-btn-secondary"
              onClick={onBack}
              title="Return to Front Desk"
            >
              <FiArrowLeft size={13} />
              <span>Front Desk</span>
            </button>
          )}

          <button
            type="button"
            className="hk-btn hk-btn-secondary"
            onClick={() => loadData(false)}
            title="Refresh room statuses"
          >
            <FiRefreshCw size={13} className={isLoading ? 'ppm-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      {error && (
        <div className="hk-alert-banner">
          {error}
        </div>
      )}

      {/* KPI METRIC STRIP */}
      <HousekeepingStats
        stats={stats}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        onUrgentClick={() => setStatusFilter('DIRTY')}
      />

      {/* TOOLBAR CONTROLS */}
      <HousekeepingFilters
        stats={stats}
        properties={properties}
        selectedPropertyId={selectedPropertyId}
        onPropertyChange={setSelectedPropertyId}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* CONTENT AREA: GRID VS TABLE */}
      {isLoading ? (
        <div className="hk-loading-state">
          Loading real-time room statuses &amp; team assignments...
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="hk-empty-state">
          <FiHome size={28} className="hk-empty-icon" />
          <div className="hk-empty-title">No Rooms Found</div>
          <div className="hk-empty-desc">
            Try adjusting your property selector or clearing status filters.
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="hk-cards-grid">
          {filteredRooms.map(room => (
            <RoomCard
              key={room.id}
              room={room}
              onOpenUpdate={setActiveUpdateRoom}
              onOpenMaintenance={setActiveMaintenanceRoom}
              onViewPhotoProof={setActivePhotoAuditRoom}
            />
          ))}
        </div>
      ) : (
        <RoomOperationsTable
          rooms={filteredRooms}
          onOpenUpdate={setActiveUpdateRoom}
          onOpenMaintenance={setActiveMaintenanceRoom}
          onViewPhotoProof={setActivePhotoAuditRoom}
        />
      )}

      {/* OVERLAY MODALS */}
      <UpdateRoomStatusModal
        isOpen={Boolean(activeUpdateRoom)}
        room={activeUpdateRoom}
        teamMembers={teamMembers}
        onClose={() => setActiveUpdateRoom(null)}
        onSubmit={handleUpdateStatusSubmit}
      />

      <MaintenanceModal
        isOpen={Boolean(activeMaintenanceRoom)}
        room={activeMaintenanceRoom}
        onClose={() => setActiveMaintenanceRoom(null)}
        onSubmitReport={handleReportMaintenanceSubmit}
        onSubmitResolve={handleResolveMaintenanceSubmit}
      />

      <PhotoAuditModal
        isOpen={Boolean(activePhotoAuditRoom)}
        room={activePhotoAuditRoom}
        onClose={() => setActivePhotoAuditRoom(null)}
      />
    </div>
  );
}
