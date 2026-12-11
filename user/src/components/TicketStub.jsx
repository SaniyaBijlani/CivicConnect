// TicketStub.jsx - Custom Perforated Ticket Stub Motif
import React from 'react';
import { MapPin, Calendar, Building, ArrowRight } from 'lucide-react';

export default function TicketStub({ complaint, onClick }) {
  const { id, title, description, department, location, date, status } = complaint;

  // Map status class names
  const getStatusClass = (statusStr) => {
    switch (statusStr) {
      case 'Submitted': return 'submitted';
      case 'Reviewed': return 'reviewed';
      case 'In Progress': return 'progress';
      case 'Resolved': return 'resolved';
      default: return 'submitted';
    }
  };

  return (
    <div className="ticket-card" onClick={onClick} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onClick()}>
      {/* Main Ticket Information (Left Side) */}
      <div className="ticket-main">
        <div className="ticket-category-pill">
          <Building size={12} style={{ marginRight: '4px' }} />
          {department}
        </div>
        <div className="ticket-header">
          <div>
            <h4 className="ticket-title">{title}</h4>
            <p className="ticket-desc">{description}</p>
          </div>
        </div>

        {/* Meta Info */}
        <div className="ticket-meta">
          <span>
            <MapPin size={14} />
            {location}
          </span>
          <span>
            <Calendar size={14} />
            {date}
          </span>
        </div>
      </div>

      {/* Perforation Line (Dashed) */}
      <div className="ticket-perforation"></div>

      {/* Stub Section (Right Side) */}
      <div className="ticket-stub">
        {/* Rightmost accent status color bar */}
        <div className={`ticket-status-bar ${getStatusClass(status)}`}></div>
        
        <span className="text-secondary" style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>
          Ticket No.
        </span>
        <div className="ticket-id">{id}</div>
        
        <span className={`ticket-badge ${getStatusClass(status)}`}>
          {status}
        </span>
        
        <span style={{ display: 'flex', alignItems: 'center', fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: '600', marginTop: '0.25rem' }}>
          Details <ArrowRight size={12} style={{ marginLeft: '2px' }} />
        </span>
      </div>
    </div>
  );
}