// Dashboard.jsx - User Metrics Dashboard
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FolderOpen, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  ArrowRight, 
  PlusCircle, 
  FileText,
  UserCheck
} from 'lucide-react';
import { mockApi } from '../data/mockApi';

export default function Dashboard({ complaints }) {
  const navigate = useNavigate();

  // Compute stats using mockApi helper
  const stats = mockApi.getDashboardStats(complaints);

  return (
    <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
      
      {/* Welcome Banner */}
      <div style={{ backgroundColor: 'white', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '2rem', marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.25rem' }}>
            <UserCheck size={16} />
            
          </div>
          <h2 style={{ fontSize: '1.8rem', color: 'var(--color-primary-dark)', margin: 0 }}>
            Welcome back, Rahul Sharma
          </h2>
          <p className="text-secondary" style={{ marginTop: '0.25rem' }}>
            Monitor the status of your lodged complaints or submit new civic issues in your ward.
          </p>
        </div>
        
        <button 
          className="btn btn-primary" 
          onClick={() => navigate('/file-complaint')}
          style={{ display: 'inline-flex', gap: '0.5rem' }}
        >
          <PlusCircle size={18} />
          File New Complaint
        </button>
      </div>

      {/* Analytics Grid */}
      <div className="analytics-grid" style={{ marginBottom: '2.5rem' }}>
        
        {/* Total Complaints */}
        <div className="analytic-card total">
          <div className="analytic-icon-wrapper">
            <FolderOpen size={24} />
          </div>
          <div className="analytic-info">
            <span className="analytic-num">{stats.total}</span>
            <span className="analytic-label">Total Grievances</span>
          </div>
        </div>

        {/* Reviewed */}
        <div className="analytic-card reviewed">
          <div className="analytic-icon-wrapper">
            <Eye size={24} />
          </div>
          <div className="analytic-info">
            <span className="analytic-num">{stats.reviewed}</span>
            <span className="analytic-label">Reviewed</span>
          </div>
        </div>

        {/* In Progress */}
        <div className="analytic-card progress">
          <div className="analytic-icon-wrapper">
            <AlertCircle size={24} />
          </div>
          <div className="analytic-info">
            <span className="analytic-num">{stats.progress}</span>
            <span className="analytic-label">In Progress</span>
          </div>
        </div>

        {/* Resolved */}
        <div className="analytic-card resolved">
          <div className="analytic-icon-wrapper">
            <CheckCircle2 size={24} />
          </div>
          <div className="analytic-info">
            <span className="analytic-num">{stats.resolved}</span>
            <span className="analytic-label">Resolved</span>
          </div>
        </div>

      </div>

      {/* Bottom Layout - Recent Activity and Help Info */}
      <div className="grid grid-cols-3 gap-3">
        
        {/* Recent complaints overview card */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div className="flex justify-between align-center" style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={18} style={{ color: 'var(--color-primary)' }} />
              Recent Lodged Grievances
            </h3>
            <button 
              className="btn btn-secondary" 
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
              onClick={() => navigate('/dashboard/history')}
            >
              View History
              <ArrowRight size={14} />
            </button>
          </div>

          {complaints.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--color-text-secondary)' }}>
              No grievances found. Submitting a complaint will display it here.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {complaints.slice(0, 3).map((item) => (
                <div 
                  key={item.id} 
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)' }}
                >
                  <div>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--color-primary-dark)' }}>{item.title}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.15rem' }}>
                      Ticket: <span className="text-mono" style={{ fontWeight: 600 }}>{item.id}</span> | {item.department}
                    </div>
                  </div>
                  <span 
                    className={`ticket-badge ${
                      item.status === 'Submitted' ? 'submitted' : 
                      item.status === 'Reviewed' ? 'reviewed' : 
                      item.status === 'In Progress' ? 'progress' : 'resolved'
                    }`}
                    style={{ fontSize: '0.7rem' }}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Guidance Box */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>Need Assistance?</h3>
            <p className="text-secondary" style={{ fontSize: '0.85rem', lineHeight: '1.6', marginBottom: '1rem' }}>
              Submissions undergo verification in 2-4 hours. You can edit location or add photos directly to open tickets.
            </p>
            <div style={{ fontSize: '0.8rem', padding: '0.75rem', backgroundColor: 'rgba(224,165,38,0.1)', border: '1px solid rgba(224,165,38,0.3)', borderRadius: '6px', color: '#856404' }}>
              <strong>Toll-Free Grievance Helpline:</strong><br />
              1800-345-4567 (9 AM - 6 PM)
            </div>
          </div>
          <button 
            className="btn btn-secondary" 
            style={{ width: '100%', marginTop: '1rem' }}
            onClick={() => navigate('/dashboard/history')}
          >
            Track Grievances
          </button>
        </div>

      </div>

    </div>
  );
}
