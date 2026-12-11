// Home.jsx - Citizen Landing Page
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRight, 
  FileText, 
  CheckCircle, 
  Clock, 
  Cpu, 
  Sparkles,
  Building,
  MapPin
} from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
      
      {/* Centered Premium Hero Section */}
      <section className="hero-section text-center" style={{ padding: '5.5rem 0 4.5rem' }}>
        <div style={{ maxWidth: '850px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          {/* Tag Badge */}
          <div className="hero-badge-tag">
            <Sparkles size={13} className="ai-sparkle-icon" style={{ animation: 'pulse 1.5s infinite' }} />
            ⚡ Official Public Grievance Redressal Portal
          </div>
          
          {/* Main Title */}
          <h1 className="hero-headline" style={{ fontSize: '3.6rem', marginBottom: '1.5rem', lineHeight: '1.15', letterSpacing: '-1.5px' }}>
            Empower Your Voice. Resolve Civic Issues with <span>Nagrik Setu</span>
          </h1>
          
          {/* Subtext */}
          <p className="hero-subtext" style={{ fontSize: '1.15rem', margin: '0 auto 2.5rem', maxWidth: '720px', lineHeight: '1.7' }}>
            Submit municipal complaints in plain, everyday language. Our system automatically classifies, stamps, and dispatches your grievance to the correct local authority for quick, trackable action.
          </p>

          {/* Action CTAs */}
          <div className="hero-ctas" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '3.5rem' }}>
            <button 
              className="btn btn-primary" 
              onClick={() => navigate('/file-complaint')}
              style={{ padding: '0.95rem 2.2rem', fontSize: '1.05rem' }}
            >
              File a Complaint
              <ArrowRight size={18} />
            </button>
            <button 
              className="btn btn-secondary" 
              onClick={() => navigate('/dashboard/history')}
              style={{ padding: '0.95rem 2.2rem', fontSize: '1.05rem', backgroundColor: 'white' }}
            >
              Track Complaint
              <Clock size={18} />
            </button>
          </div>

          {/* Connected Authorities */}
          <div style={{ width: '100%', borderTop: '1.5px solid var(--color-border)', paddingTop: '2rem' }}>
            <span className="text-secondary" style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '1rem' }}>
              Connected Municipal Nodal Authorities
            </span>
            <div className="trust-networks" style={{ justifyContent: 'center' }}>
              <span className="network-badge">Delhi Jal Board (DJB)</span>
              <span className="network-badge">BBMP Bengaluru</span>
              <span className="network-badge">Municipal Corp. of Mumbai</span>
              <span className="network-badge">PWD Civil Works</span>
              <span className="network-badge">Municipal Solid Waste Dept</span>
            </div>
          </div>

        </div>
      </section>

      {/* How it Works Section */}
      <section style={{ padding: '4rem 0' }}>
        <h2 className="section-title">How Nagrik Setu Works</h2>
        <p className="section-desc">
          We bridge the gap between citizens and authorities. In just three simple steps, your voice is heard and addressed transparently.
        </p>

        <div className="work-steps">
          <div className="step-card">
            <div className="step-num">1</div>
            <div className="step-icon-box">
              <FileText size={24} />
            </div>
            <h3>Describe Your Issue</h3>
            <p className="text-secondary" style={{ fontSize: '0.9rem' }}>
              Type your complaint naturally—no legal or bureaucratic jargon needed. Upload an optional photo for evidence.
            </p>
          </div>

          <div className="step-card">
            <div className="step-num">2</div>
            <div className="step-icon-box">
              <Cpu size={24} />
            </div>
            <h3>AI Routing & Dispatch</h3>
            <p className="text-secondary" style={{ fontSize: '0.9rem' }}>
              Our natural language classifier reads your post and immediately alerts the appropriate ward officer and nodal department.
            </p>
          </div>

          <div className="step-card">
            <div className="step-num">3</div>
            <div className="step-icon-box">
              <CheckCircle size={24} />
            </div>
            <h3>Track & Resolve</h3>
            <p className="text-secondary" style={{ fontSize: '0.9rem' }}>
              Watch the status of your ticket move from Reviewed, to In Progress, to Resolved with automatic logs and notes.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <h3 style={{ color: 'white', textAlign: 'center', marginBottom: '2.5rem', fontSize: '1.75rem', fontWeight: 600 }}>
          Grievance Portal in Numbers
        </h3>
        <div className="stats-grid">
          <div className="stat-item">
            <h4>12,450+</h4>
            <p>Grievances Resolved</p>
          </div>
          <div className="stat-item">
            <h4>4.5 Days</h4>
            <p>Average Resolution Time</p>
          </div>
          <div className="stat-item">
            <h4>98.4%</h4>
            <p>Citizen Satisfaction Rate</p>
          </div>
        </div>
      </section>
      
    </div>
  );
}
