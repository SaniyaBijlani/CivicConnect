import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  MapPin, 
  Droplet, 
  Zap, 
  Trash2, 
  Search, 
  ChevronRight, 
  Filter, 
  RefreshCw, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Info, 
  X,
  ChevronLeft,
  SlidersHorizontal,
  Layers,
  ChevronDown
} from 'lucide-react';

// Department Categories configuration
const CATEGORIES = [
  { id: 'Roads & Traffic', label: 'Roads & Traffic', icon: MapPin, targetPending: 42 },
  { id: 'Water Supply', label: 'Water Supply', icon: Droplet, targetPending: 18 },
  { id: 'Electricity & Power', label: 'Electricity & Power', icon: Zap, targetPending: 27 },
  { id: 'Sanitation & Waste', label: 'Sanitation & Waste', icon: Trash2, targetPending: 15 }
];

// Helper to generate realistic, chronologically sorted mock data
const generateMockTickets = () => {
  const tickets = [];
  let idCounter = 1000;
  
  const templates = {
    'Roads & Traffic': [
      { summary: 'Large pothole causing lane blockage', clusterCount: 4, clusterName: 'Cluster A' },
      { summary: 'Traffic light signal malfunctioning at major intersection', clusterCount: 1 },
      { summary: 'Damaged speed bump near elementary school', clusterCount: 1 },
      { summary: 'Unmarked lane striping causing near-misses', clusterCount: 3, clusterName: 'Cluster D' },
      { summary: 'Fallen tree blocking secondary road', clusterCount: 1 },
      { summary: 'Missing stop sign at cross street', clusterCount: 1 },
      { summary: 'Road flooding due to poor drainage', clusterCount: 2, clusterName: 'Cluster E' }
    ],
    'Water Supply': [
      { summary: 'Main line burst causing water street flooding', clusterCount: 5, clusterName: 'Cluster B' },
      { summary: 'Extremely low water pressure in residential complex', clusterCount: 1 },
      { summary: 'Discolored / muddy tap water supply', clusterCount: 1 },
      { summary: 'Unscheduled water outage for over 12 hours', clusterCount: 3, clusterName: 'Cluster F' },
      { summary: 'Leaking fire hydrant on corner', clusterCount: 1 },
      { summary: 'Incorrect billing / water meter malfunction', clusterCount: 1 }
    ],
    'Electricity & Power': [
      { summary: 'Frequent voltage fluctuations causing appliance issues', clusterCount: 3, clusterName: 'Cluster C' },
      { summary: 'Entire block power outage after high winds', clusterCount: 1 },
      { summary: 'Flickering streetlights on municipal path', clusterCount: 1 },
      { summary: 'Exposed live electrical wires near playground', clusterCount: 1 },
      { summary: 'Sparking transformer on power pole', clusterCount: 2, clusterName: 'Cluster G' },
      { summary: 'New utility pole connection delay', clusterCount: 1 }
    ],
    'Sanitation & Waste': [
      { summary: 'Public garbage bins overflowing near central park', clusterCount: 4, clusterName: 'Cluster H' },
      { summary: 'Illegal dumping of commercial construction waste', clusterCount: 1 },
      { summary: 'Biweekly trash collection missed for sector 3', clusterCount: 1 },
      { summary: 'Hazardous medical waste dumped in public alleyway', clusterCount: 1 },
      { summary: 'Dead animal carcass removal requested', clusterCount: 1 },
      { summary: 'Foul odor emanating from local sewer drain', clusterCount: 1 }
    ]
  };

  CATEGORIES.forEach(category => {
    const targetPending = category.targetPending;
    
    // We want to generate resolved complaints summing to a targeted count
    const resolvedTargets = {
      'Roads & Traffic': 12,
      'Water Supply': 6,
      'Electricity & Power': 9,
      'Sanitation & Waste': 5
    };
    const targetResolved = resolvedTargets[category.id] || 5;

    // Helper to generate tickets for a specific status list
    const generateForStatus = (targetSum, statusList) => {
      let currentSum = 0;
      let templateIndex = 0;
      const catTemplates = templates[category.id];

      while (currentSum < targetSum) {
        idCounter++;
        const template = catTemplates[templateIndex % catTemplates.length];
        templateIndex++;

        // Determine cluster count: force to fit exactly the remaining target sum
        const remaining = targetSum - currentSum;
        let count = template.clusterCount;
        if (count > remaining) {
          count = remaining;
        }

        currentSum += count;

        const status = statusList.length === 1 
          ? statusList[0] 
          : (idCounter % 2 === 0 ? statusList[0] : statusList[1]);

        // Dates distribution
        const day = Math.floor(1 + (currentSum / targetSum) * 15);
        const dateString = `July ${day < 10 ? '0' + day : day}, 2026`;

        const description = `This is a parent ticket representing a reported issue regarding: "${template.summary}". Multiple citizens have highlighted this grievance as a key concern. AI duplication clustering has consolidated reports to avoid dashboard clutter and help the operations team prioritize.`;

        // Child reports generator
        const childReports = count > 1 ? Array.from({ length: count }, (_, idx) => ({
          id: `R-${idCounter}-${idx + 1}`,
          reporter: ['Jane Doe', 'John Smith', 'Alice Johnson', 'Bob Brown', 'Charlie Davis'][idx % 5],
          phone: `+1 555-01${70 + idx}`,
          time: `July ${day}, 09:${30 + idx * 5} AM`,
          text: `Merged report regarding ${template.summary.toLowerCase()}.`
        })) : [];

        tickets.push({
          id: `#AIPS-${idCounter}`,
          date: dateString,
          dayVal: day,
          status,
          category: category.id,
          summary: template.summary,
          clusterCount: count,
          cluster: count > 1 ? `${template.clusterName} (${count} merged reports)` : 'Unique',
          isUnique: count === 1,
          description,
          childReports
        });
      }
    };

    // Generate pending tickets
    generateForStatus(targetPending, ['Awaiting Review', 'In Progress']);

    // Generate resolved tickets
    generateForStatus(targetResolved, ['Resolved']);
  });

  // Sort oldest to newest
  tickets.sort((a, b) => a.dayVal - b.dayVal);

  return tickets;
};

export default function Dashboard() {
  const [tickets, setTickets] = useState([]);

  // Fetch live ML-classified complaints from grievance-backend
  React.useEffect(() => {
    const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
    const mapDept = (dept) => {
      if (!dept) return 'Roads & Traffic';
      const d = dept.toLowerCase();
      if (d.includes('electric')) return 'Electricity & Power';
      if (d.includes('water')) return 'Water Supply';
      if (d.includes('sanitation') || d.includes('waste') || d.includes('garbage')) return 'Sanitation & Waste';
      return 'Roads & Traffic';
    };
    const mapStatus = (s) => {
      if (!s) return 'Awaiting Review';
      const l = s.toLowerCase();
      if (l === 'resolved') return 'Resolved';
      if (l === 'in_progress' || l === 'in progress') return 'In Progress';
      return 'Awaiting Review';
    };

    fetch(`${API_BASE}/api/dashboard/admin`)
      .then((res) => (res.ok ? res.json() : null))
      .then((grouped) => {
        if (!grouped) return;
        const liveTickets = [];
        Object.entries(grouped).forEach(([dept, items]) => {
          items.forEach((item) => {
            liveTickets.push({
              id: item.ticket_id,
              date: item.created_at ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Recent',
              dayVal: 16,
              status: mapStatus(item.status),
              category: mapDept(dept),
              mlDepartment: dept,
              summary: item.text.length > 70 ? item.text.slice(0, 70) + '...' : item.text,
              description: item.text,
              location: item.location,
              clusterCount: item.duplicate_count || 1,
              clusterName: item.duplicate_count > 1 ? `Duplicates (${item.duplicate_count})` : undefined,
              isLive: true,
            });
          });
        });
        setTickets(liveTickets);
      })
      .catch(() => {
        // Keep mock tickets if backend is offline
      });
  }, []);
  const [activeCategory, setActiveCategory] = useState('Overview'); // 'Overview' or specific Category ID
  const [statusFilter, setStatusFilter] = useState(null); // 'Awaiting Review', 'In Progress', 'Resolved' or null
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTicket, setSelectedTicket] = useState(null); // For Details Drawer/Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newComplaint, setNewComplaint] = useState({
    category: 'Roads & Traffic',
    summary: '',
    status: 'Awaiting Review',
    clusterCount: 1,
    description: ''
  });
  const itemsPerPage = 8;

  // Handle adding a new complaint dynamically
  const handleAddNewComplaint = (e) => {
    e.preventDefault();
    
    // Generate a new ticket ID dynamically
    const nextIdVal = tickets.length > 0 
      ? Math.max(...tickets.map(t => parseInt(t.id.replace('#AIPS-', ''), 10) || 1000)) + 1
      : 1001;
      
    const countVal = Number(newComplaint.clusterCount) || 1;
      
    const newTicket = {
      id: `#AIPS-${nextIdVal}`,
      date: 'July 16, 2026',
      dayVal: 16, // Current day
      status: newComplaint.status,
      category: newComplaint.category,
      summary: newComplaint.summary,
      clusterCount: countVal,
      cluster: countVal > 1 ? `Manual Cluster (${countVal} merged reports)` : 'Unique',
      isUnique: countVal === 1,
      description: newComplaint.description || `Manually logged grievance regarding: "${newComplaint.summary}".`,
      childReports: countVal > 1 ? Array.from({ length: countVal }, (_, idx) => ({
        id: `R-${nextIdVal}-${idx + 1}`,
        reporter: 'Citizen Reporter',
        phone: '+1 555-0100',
        time: 'July 16, 12:50 PM',
        text: `Manual report for ${newComplaint.summary.toLowerCase()}.`
      })) : []
    };

    setTickets(prev => {
      const updated = [...prev, newTicket];
      // Keep it sorted chronologically by dayVal
      return updated.sort((a, b) => a.dayVal - b.dayVal);
    });
    
    // Reset form state & close modal
    setNewComplaint({
      category: 'Roads & Traffic',
      summary: '',
      status: 'Awaiting Review',
      clusterCount: 1,
      description: ''
    });
    setIsAddModalOpen(false);
  };

  // Handle status changing in the interactive dropdown
  const handleStatusChange = async (ticketId, newStatus) => {
    setTickets(prevTickets =>
      prevTickets.map(ticket =>
        ticket.id === ticketId ? { ...ticket, status: newStatus } : ticket
      )
    );
    if (selectedTicket && selectedTicket.id === ticketId) {
      setSelectedTicket(prev => ({ ...prev, status: newStatus }));
    }

    const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
    try {
      await fetch(`${API_BASE}/api/complaints/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket_id: ticketId, new_status: newStatus }),
      });
    } catch {
      // Keep optimistic UI update if backend is unreachable
    }
  };

  // Helper to determine status dropdown classes for dynamic background colors
  const getDropdownClass = (status) => {
    switch (status) {
      case 'Awaiting Review': return 'status-dropdown awaiting';
      case 'In Progress': return 'status-dropdown progress';
      case 'Resolved': return 'status-dropdown resolved';
      default: return 'status-dropdown';
    }
  };

  // Calculate dynamic pending counts for the Sidebar badges (summing cluster counts defensively)
  const pendingCounts = useMemo(() => {
    const counts = {};
    CATEGORIES.forEach(cat => {
      const sum = tickets
        .filter(t => t.category === cat.id && t.status !== 'Resolved')
        .reduce((acc, t) => acc + (Number(t.clusterCount) || 1), 0);
      counts[cat.id] = isNaN(sum) ? 0 : sum;
    });
    return counts;
  }, [tickets]);

  // Calculate dynamic sum of all pending complaints for Dashboard Overview
  const totalPendingBadgeCount = useMemo(() => {
    const sum = Object.values(pendingCounts).reduce((acc, count) => acc + (Number(count) || 0), 0);
    return isNaN(sum) ? 0 : sum;
  }, [pendingCounts]);

  // Filter tickets based on active sidebar tab and status filter
  const filteredTickets = useMemo(() => {
    let result = tickets;

    // Sidebar Category Filter
    if (activeCategory !== 'Overview') {
      result = result.filter(t => t.category === activeCategory);
    }

    // Status Filter (clicked on a status card or pill filter)
    if (statusFilter) {
      result = result.filter(t => t.status === statusFilter);
    }

    return result;
  }, [tickets, activeCategory, statusFilter]);

  // Compute status summary counts for the 4 quick-status cards (summing cluster counts defensively)
  const summaryStats = useMemo(() => {
    const relevantTickets = activeCategory === 'Overview' 
      ? tickets 
      : tickets.filter(t => t.category === activeCategory);

    const total = relevantTickets.reduce((sum, t) => sum + (Number(t.clusterCount) || 1), 0);
    const awaiting = relevantTickets.filter(t => t.status === 'Awaiting Review').reduce((sum, t) => sum + (Number(t.clusterCount) || 1), 0);
    const progress = relevantTickets.filter(t => t.status === 'In Progress').reduce((sum, t) => sum + (Number(t.clusterCount) || 1), 0);
    const resolved = relevantTickets.filter(t => t.status === 'Resolved').reduce((sum, t) => sum + (Number(t.clusterCount) || 1), 0);

    return {
      total: isNaN(total) ? 0 : total,
      awaiting: isNaN(awaiting) ? 0 : awaiting,
      progress: isNaN(progress) ? 0 : progress,
      resolved: isNaN(resolved) ? 0 : resolved
    };
  }, [tickets, activeCategory]);

  // Reset pagination when filter changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, statusFilter]);

  // Pagination calculations
  const totalItems = filteredTickets.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const paginatedTickets = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredTickets.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTickets, currentPage]);

  const activeCategoryIcon = useMemo(() => {
    if (activeCategory === 'Overview') return LayoutDashboard;
    const cat = CATEGORIES.find(c => c.id === activeCategory);
    return cat ? cat.icon : LayoutDashboard;
  }, [activeCategory]);

  return (
    <div className="dashboard-layout">
      {/* 1. SIDEBAR NAVIGATION */}
      <aside className="sidebar">
        <div className="sidebar-brand-section">
          <div className="sidebar-logo">A</div>
          <span className="sidebar-brand-text">Admin Dashboard</span>
        </div>

        <div className="sidebar-nav">
          <div>
            <div className="nav-section-title">Menu</div>
            <ul className="nav-menu-list">
              <li>
                <button 
                  className={`nav-item-btn ${activeCategory === 'Overview' ? 'active' : ''}`}
                  onClick={() => { setActiveCategory('Overview'); setStatusFilter(null); }}
                >
                  <span className="nav-item-btn-content">
                    <LayoutDashboard size={18} />
                    Dashboard Overview
                  </span>
                  <span className="nav-badge">{totalPendingBadgeCount}</span>
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="nav-section-title">Departments</div>
            <ul className="nav-menu-list">
              {CATEGORIES.map(category => {
                const IconComp = category.icon;
                const count = pendingCounts[category.id] || 0;
                const isActive = activeCategory === category.id;
                return (
                  <li key={category.id}>
                    <button
                      className={`nav-item-btn ${isActive ? 'active' : ''}`}
                      onClick={() => { setActiveCategory(category.id); setStatusFilter(null); }}
                    >
                      <span className="nav-item-btn-content">
                        <IconComp size={18} />
                        {category.label}
                      </span>
                      <span className="nav-badge">{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="admin-profile">
            <div className="admin-avatar">AD</div>
            <div className="admin-info">
              <span className="admin-name">Sarah Jenkins</span>
              <span className="admin-role">System Administrator</span>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. MAIN WORKSPACE */}
      <main className="main-workspace">
        {/* Workspace Header */}
        <header className="workspace-header">
          <div className="breadcrumb">
            <span>Dashboard</span>
            <span className="breadcrumb-separator"><ChevronRight size={12} /></span>
            <span style={{ fontWeight: 500 }}>{activeCategory === 'Overview' ? 'Overview' : 'Departments'}</span>
          </div>

          <div className="header-title-row">
            <div>
              <h1 className="header-title">{activeCategory}</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '4px' }}>
                Manage, review, and dispatch incoming citizen grievances.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div className="header-meta">
                <span className="pulse-indicator"></span>
                <span style={{ fontWeight: 500 }}>Live System Active</span>
              </div>
              
            </div>
          </div>
        </header>

        {/* Workspace Content */}
        <div className="workspace-content">
          {/* Quick-Status Summary Cards */}
          <section className="summary-cards-grid">
            {/* Total Complaints */}
            <div 
              className={`summary-card total ${statusFilter === null ? 'active-filter' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setStatusFilter(null)}
              title="Click to clear status filter"
            >
              <div className="card-header-info">
                <span className="card-title">Total Complaints</span>
                <div className="card-icon-container">
                  <LayoutDashboard size={20} />
                </div>
              </div>
              <div className="card-value">{summaryStats.total}</div>
              <div className="card-trend trend-neutral">
                <span>Active Category Volume</span>
              </div>
            </div>

            {/* Awaiting Review */}
            <div 
              className={`summary-card awaiting ${statusFilter === 'Awaiting Review' ? 'active-filter' : ''}`}
              style={{ cursor: 'pointer', borderLeft: statusFilter === 'Awaiting Review' ? '3px solid #eab308' : '' }}
              onClick={() => setStatusFilter('Awaiting Review')}
              title="Filter by Awaiting Review"
            >
              <div className="card-header-info">
                <span className="card-title">Awaiting Review</span>
                <div className="card-icon-container">
                  <AlertCircle size={20} />
                </div>
              </div>
              <div className="card-value">{summaryStats.awaiting}</div>
              <div className="card-trend trend-down">
                <span>Urgent Priority</span>
              </div>
            </div>

            {/* In Progress */}
            <div 
              className={`summary-card progress ${statusFilter === 'In Progress' ? 'active-filter' : ''}`}
              style={{ cursor: 'pointer', borderLeft: statusFilter === 'In Progress' ? '3px solid #3b82f6' : '' }}
              onClick={() => setStatusFilter('In Progress')}
              title="Filter by In Progress"
            >
              <div className="card-header-info">
                <span className="card-title">In Progress</span>
                <div className="card-icon-container">
                  <Clock size={20} />
                </div>
              </div>
              <div className="card-value">{summaryStats.progress}</div>
              <div className="card-trend trend-neutral">
                <span>Under Operations</span>
              </div>
            </div>

            {/* Resolved */}
            <div 
              className={`summary-card resolved ${statusFilter === 'Resolved' ? 'active-filter' : ''}`}
              style={{ cursor: 'pointer', borderLeft: statusFilter === 'Resolved' ? '3px solid #22c55e' : '' }}
              onClick={() => setStatusFilter('Resolved')}
              title="Filter by Resolved"
            >
              <div className="card-header-info">
                <span className="card-title">Resolved</span>
                <div className="card-icon-container">
                  <CheckCircle2 size={20} />
                </div>
              </div>
              <div className="card-value">{summaryStats.resolved}</div>
              <div className="card-trend trend-up">
                <span>Success Rate: 100%</span>
              </div>
            </div>
          </section>

          {/* 3. COMPLAINTS DATA TABLE */}
          <section className="data-table-section">
            <div className="table-header-bar">
              <h2 className="table-header-title">
                 <SlidersHorizontal size={18} style={{ color: 'var(--brand-primary)' }} />
                 Grievance Dispatch Board
                 <span className="table-badge-count">
                   {filteredTickets.reduce((sum, t) => sum + (Number(t.clusterCount) || 1), 0)} Complaints
                 </span>
              </h2>

              {/* WhatsApp style filter pills replacing the search option */}
              <div className="table-controls">
                <div className="whatsapp-filters">
                  {[
                    { id: null, label: 'All' },
                    { id: 'Awaiting Review', label: 'Awaiting' },
                    { id: 'In Progress', label: 'In Progress' },
                    { id: 'Resolved', label: 'Resolved' }
                  ].map(pill => (
                    <button
                      key={pill.label}
                      className={`whatsapp-filter-pill ${statusFilter === pill.id ? 'active' : ''}`}
                      onClick={() => setStatusFilter(pill.id)}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="table-responsive">
              <table className="complaints-table">
                <thead>
                  <tr>
                    <th>Ticket ID</th>
                    <th>Date Lodged</th>
                    <th>Short Summary</th>
                    <th style={{ textAlign: 'center' }}>Duplicate Cluster</th>
                    <th style={{ textAlign: 'right' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTickets.length > 0 ? (
                    paginatedTickets.map(ticket => (
                      <tr key={ticket.id}>
                        {/* Ticket ID - Clickable to trigger details drawer */}
                        <td>
                          <button 
                            className="ticket-id-btn"
                            onClick={() => setSelectedTicket(ticket)}
                            title="Click to review ticket details"
                          >
                            {ticket.id}
                          </button>
                        </td>

                        {/* Date Lodged */}
                        <td>
                          <span className="date-lodged">{ticket.date}</span>
                        </td>

                        {/* Short Summary */}
                        <td>
                          <div className="summary-text-container">
                            <div className="summary-title">{ticket.summary}</div>
                            <div className="summary-desc">Category: {ticket.category}</div>
                          </div>
                        </td>

                        {/* Duplicate Cluster - Numeric only (1 for unique, merged count for clustered) */}
                        <td style={{ textAlign: 'center' }}>
                          {ticket.isUnique ? (
                            <span className="cluster-count-badge unique">1</span>
                          ) : (
                            <span className="cluster-count-badge clustered" title={ticket.cluster}>
                              {ticket.clusterCount}
                            </span>
                          )}
                        </td>

                        {/* Interactive Status Dropdown (on extreme right) */}
                        <td style={{ textAlign: 'right' }}>
                          <select 
                            value={ticket.status} 
                            onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                            className={getDropdownClass(ticket.status)}
                          >
                            <option value="Awaiting Review">Awaiting Review</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr className="empty-state-row">
                      <td colSpan="5">
                        <div className="empty-state-container">
                          <AlertCircle size={32} style={{ color: 'var(--text-muted)' }} />
                          <h3 className="empty-state-title">No Complaints Found</h3>
                          <p style={{ fontSize: '0.875rem' }}>We couldn't find any complaints matching your active filter.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="pagination-bar">
              <span className="pagination-text">
                Showing {totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} entries
              </span>
              <div className="pagination-controls">
                <button 
                  className="pagination-btn"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                <button 
                  className="pagination-btn"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* DETAILED TICKET SLIDE-OVER / DRAWER (Premium UI UX) */}
      {selectedTicket && (
        <div style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(4px)',
          zIndex: 100,
          display: 'flex',
          justifyContent: 'flex-end',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '520px',
            backgroundColor: 'white',
            height: '100%',
            boxShadow: '-10px 0 25px -5px rgba(0, 0, 0, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            animation: 'slideIn 0.3s ease-out',
            overflowY: 'auto'
          }}>
            {/* Drawer Header */}
            <div style={{
              padding: '24px 32px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <span className="ticket-id" style={{ fontSize: '0.875rem' }}>{selectedTicket.id}</span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, marginTop: '4px' }}>Review Grievance</h3>
              </div>
              <button 
                onClick={() => setSelectedTicket(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  padding: '8px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#f1f5f9'
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Drawer Content */}
            <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px', flex: 1 }}>
              {/* Meta Info Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>Category</span>
                  <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                    {(() => {
                      const iconMap = {
                        'Roads & Traffic': MapPin,
                        'Water Supply': Droplet,
                        'Electricity & Power': Zap,
                        'Sanitation & Waste': Trash2
                      };
                      const Icon = iconMap[selectedTicket.category] || Info;
                      return <Icon size={14} style={{ color: 'var(--brand-primary)' }} />;
                    })()}
                    {selectedTicket.category}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>Date Lodged</span>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: '4px' }}>{selectedTicket.date}</div>
                </div>
              </div>

              {/* Status Update Card */}
              <div>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '8px' }}>Update Status</span>
                <select 
                  value={selectedTicket.status} 
                  onChange={(e) => handleStatusChange(selectedTicket.id, e.target.value)}
                  className={getDropdownClass(selectedTicket.status)}
                  style={{ width: '100%', padding: '10px 32px 10px 16px', fontSize: '0.925rem' }}
                >
                  <option value="Awaiting Review">Awaiting Review</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              {/* Summary & Description */}
              <div>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Summary of Grievance</span>
                <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1rem', marginBottom: '8px' }}>{selectedTicket.summary}</h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{selectedTicket.description}</p>
              </div>

              {/* Duplicate Clustering section */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>AI Cluster Consolidation</span>
                  <span className={`cluster-badge ${selectedTicket.isUnique ? 'unique' : 'clustered'}`}>
                    {selectedTicket.isUnique ? 'Unique Report' : selectedTicket.cluster}
                  </span>
                </div>
                
                {/* Hiding details in primary view, but expanding here in the detail drawer to show admin details! */}
                {selectedTicket.isUnique ? (
                  <div style={{ border: '1px solid var(--border-color)', borderRadius: '8px', padding: '16px', fontSize: '0.875rem', color: 'var(--text-secondary)', backgroundColor: '#fafbfc' }}>
                    This is a unique, standalone citizen grievance. No duplicate reports have been clustered with this ticket.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                      The following duplicate reports were automatically merged by AIPS2 AI models:
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto', paddingRight: '4px' }}>
                      {selectedTicket.childReports.map(child => (
                        <div key={child.id} style={{ border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px', fontSize: '0.8125rem', backgroundColor: '#fafbfc' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontWeight: 600, color: 'var(--text-primary)' }}>
                            <span>{child.reporter} ({child.phone})</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{child.time}</span>
                          </div>
                          <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>"{child.text}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Drawer Footer */}
            <div style={{
              padding: '24px 32px',
              borderTop: '1px solid var(--border-color)',
              backgroundColor: '#fafbfc',
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end'
            }}>
              <button 
                className="pagination-btn"
                style={{ padding: '8px 16px' }}
                onClick={() => setSelectedTicket(null)}
              >
                Close Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD COMPLAINT MODAL */}
      {isAddModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(4px)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '480px',
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            border: '1px solid var(--border-color)',
            animation: 'fadeIn 0.2s ease-out'
          }}>
            {/* Header */}
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fafbfc' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', fontWeight: 700 }}>Log New Grievance</h3>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Form Content */}
            <form onSubmit={handleAddNewComplaint} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Category */}
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '6px' }}>Department Category</label>
                <select 
                  value={newComplaint.category}
                  onChange={(e) => setNewComplaint({...newComplaint, category: e.target.value})}
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '0.875rem', outline: 'none' }}
                >
                  {CATEGORIES.map(c => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '6px' }}>Initial Status</label>
                <select 
                  value={newComplaint.status}
                  onChange={(e) => setNewComplaint({...newComplaint, status: e.target.value})}
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '0.875rem', outline: 'none' }}
                >
                  <option value="Awaiting Review">Awaiting Review</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              {/* Complaint Count / Duplicate Cluster */}
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '6px' }}>Number of Reports (Clustered)</label>
                <input 
                  type="number"
                  min="1"
                  value={newComplaint.clusterCount}
                  onChange={(e) => setNewComplaint({...newComplaint, clusterCount: Math.max(1, parseInt(e.target.value, 10) || 1)})}
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '0.875rem', outline: 'none' }}
                />
              </div>

              {/* Short Summary */}
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '6px' }}>Short Summary</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Broken water line near high school"
                  value={newComplaint.summary}
                  onChange={(e) => setNewComplaint({...newComplaint, summary: e.target.value})}
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '0.875rem', outline: 'none' }}
                />
              </div>

              {/* Description */}
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '6px' }}>Detailed Description</label>
                <textarea 
                  rows="3"
                  placeholder="Provide detailed description..."
                  value={newComplaint.description}
                  onChange={(e) => setNewComplaint({...newComplaint, description: e.target.value})}
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '0.875rem', outline: 'none', resize: 'vertical' }}
                />
              </div>

              {/* Footer Actions */}
              <div style={{ display: 'flex', gap: '12px', marginTop: '8px', justifyContent: 'flex-end' }}>
                <button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)}
                  style={{ padding: '10px 16px', border: '1px solid var(--border-color)', borderRadius: '8px', background: 'white', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  style={{ padding: '10px 16px', border: 'none', borderRadius: '8px', background: 'var(--brand-primary)', color: 'white', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
                >
                  Log Grievance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
