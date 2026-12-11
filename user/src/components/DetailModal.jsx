// DetailModal.jsx - Complaint Details Modal Overlay
import React, { useEffect, useRef } from 'react';
import { X, MapPin, Calendar, Building, Landmark, Check, FileText } from 'lucide-react';

export default function DetailModal({ complaint, onClose }) {
  const modalRef = useRef();

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    // Focus lock inside modal
    if (modalRef.current) {
      modalRef.current.focus();
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!complaint) return null;

  const { id, title, description, department, location, date, status, history, photoUrl } = complaint;

  // Backdrop click handler
  const handleBackdropClick = (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      onClose();
    }
  };

  // Steps for the progress stepper
  const steps = ["Submitted", "Reviewed", "In Progress", "Resolved"];
  
  const getStepIndex = (statusStr) => {
    return steps.indexOf(statusStr);
  };

  const currentStepIdx = getStepIndex(status);

  return (
    <div className="modal-overlay" onClick={handleBackdropClick}>
      <div 
        className="modal-content" 
        ref={modalRef} 
        tabIndex={-1} 
        role="dialog" 
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Modal Header */}
        <div className="modal-header">
          <div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', opacity: 0.85 }}>
              GRIEVANCE TICKET: {id}
            </span>
            <h3 id="modal-title" style={{ marginTop: '0.15rem' }}>{title}</h3>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          
          {/* Stepper Status Progress */}
          <div style={{ marginTop: '0.5rem', marginBottom: '1rem' }}>
            <h5 className="detail-label" style={{ textAlign: 'center' }}>Processing Timeline</h5>
            <div className="stepper">
              {steps.map((step, idx) => {
                const isCompleted = idx < currentStepIdx || status === "Resolved";
                const isActive = idx === currentStepIdx && status !== "Resolved";
                
                return (
                  <div 
                    key={step} 
                    className={`step-node ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
                  >
                    <div className="step-circle">
                      {isCompleted ? <Check size={14} /> : (idx + 1)}
                    </div>
                    <span className="step-label">{step}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Details Grid */}
          <div className="modal-details-grid">
            <div>
              <div className="detail-label">Assigned Department</div>
              <div className="detail-val" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Building size={16} style={{ color: 'var(--color-primary)' }} />
                {department}
              </div>
            </div>
            <div>
              <div className="detail-label">Status</div>
              <div className="detail-val">
                <span 
                  className={`ticket-badge ${
                    status === 'Submitted' ? 'submitted' : 
                    status === 'Reviewed' ? 'reviewed' : 
                    status === 'In Progress' ? 'progress' : 'resolved'
                  }`}
                  style={{ fontSize: '0.8rem', padding: '0.2rem 0.5rem' }}
                >
                  {status}
                </span>
              </div>
            </div>
            <div>
              <div className="detail-label">Location / Ward</div>
              <div className="detail-val" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <MapPin size={16} style={{ color: 'var(--color-primary)' }} />
                {location}
              </div>
            </div>
            <div>
              <div className="detail-label">Date Filed</div>
              <div className="detail-val" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Calendar size={16} style={{ color: 'var(--color-primary)' }} />
                {date}
              </div>
            </div>
          </div>

          {/* Full Description */}
          <div>
            <div className="detail-label">Complaint Description</div>
            <p style={{ fontSize: '0.95rem', lineHeight: '1.6', color: 'var(--color-text)', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
              {description}
            </p>
          </div>

          {/* History Log */}
          {history && history.length > 0 && (
            <div>
              <div className="detail-label">Grievance Audit Logs</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                {history.map((log, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '0.75rem', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-primary)', marginTop: '0.35rem' }}></div>
                      {idx !== history.length - 1 && <div style={{ flexGrow: 1, width: '2px', backgroundColor: 'var(--color-border)', margin: '0.25rem 0' }}></div>}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--color-primary-dark)' }}>{log.status} <span style={{ fontWeight: 400, color: 'var(--color-text-secondary)', fontSize: '0.75rem', marginLeft: '0.5rem' }}>{log.date}</span></div>
                      <div style={{ color: 'var(--color-text-secondary)', marginTop: '0.1rem' }}>{log.comment}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Attached Photo */}
          {photoUrl ? (
            <div>
              <div className="detail-label">Attached Supporting Image</div>
              <div style={{ marginTop: '0.5rem', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
                <img 
                  src={photoUrl} 
                  alt="Citizen uploaded evidence" 
                  style={{ width: '100%', maxHeight: '240px', objectFit: 'cover', display: 'block' }} 
                />
              </div>
            </div>
          ) : (
            <div>
              <div className="detail-label">Supporting Evidence</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', border: '1.5px dashed var(--color-border)', borderRadius: '8px' }}>
                <FileText size={16} />
                No files or images attached for this ticket.
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
