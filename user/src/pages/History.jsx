// History.jsx - Complaint History Tracking Page
import React, { useState } from 'react';
import TicketStub from '../components/TicketStub';
import DetailModal from '../components/DetailModal';
import { Landmark, Search, Inbox, AlertTriangle } from 'lucide-react';

export default function History({ complaints }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Status Filter options
  const filterOptions = ['All', 'Submitted', 'Reviewed', 'In Progress', 'Resolved'];

  // Handle status filter and search query matches
  const filteredComplaints = complaints.filter((c) => {
    const matchesFilter = activeFilter === 'All' || c.status.toLowerCase() === activeFilter.toLowerCase();
    const matchesSearch = 
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      c.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
      c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.department.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
      
      {/* Page Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '2rem', color: 'var(--color-primary-dark)', margin: 0 }}>
          Grievance History & Tracking
        </h2>
        <p className="text-secondary" style={{ marginTop: '0.25rem' }}>
          Track status updates, review department assignments, and audit timeline logs of your reported issues.
        </p>
      </div>

      {/* Search and Filters Layout */}
      <div style={{ backgroundColor: 'white', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '1.25rem', marginBottom: '2rem' }}>
        

        {/* WhatsApp-style Filter Pills */}
        <div>
          <span className="text-secondary" style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '0.5rem' }}>
            Filter by Status
          </span>
          <div className="pill-filters-row">
            {filterOptions.map((filter) => (
              <button
                key={filter}
                className={`pill-filter ${activeFilter === filter ? 'active' : ''}`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Complaints List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '3rem' }}>
        {filteredComplaints.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', backgroundColor: 'white', border: '1px solid var(--color-border)', borderRadius: '12px' }}>
            <Inbox size={48} style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem', strokeWidth: 1.5 }} />
            <h4 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>No complaints found</h4>
            <p className="text-secondary" style={{ fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto' }}>
              We couldn't find any complaints matching your criteria. Try changing the status filter or clearing your search.
            </p>
          </div>
        ) : (
          filteredComplaints.map((complaint) => (
            <TicketStub 
              key={complaint.id} 
              complaint={complaint} 
              onClick={() => setSelectedComplaint(complaint)} 
            />
          ))
        )}
      </div>

      {/* Details Modal */}
      {selectedComplaint && (
        <DetailModal 
          complaint={selectedComplaint} 
          onClose={() => setSelectedComplaint(null)} 
        />
      )}

    </div>
  );
}
