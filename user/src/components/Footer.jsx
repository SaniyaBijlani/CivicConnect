// Footer.jsx - Simple Clean Footer
import React from 'react';
import { Landmark, ShieldAlert, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-brand">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Landmark size={20} style={{ color: 'var(--color-accent)' }} />
              Nagrik<span>Setu</span>
            </h4>
            <p style={{ fontSize: '0.9rem', lineHeight: '1.6', marginTop: '0.5rem' }}>
              An AI-powered official initiative for citizen grievance lodging and transparent tracking. Empowering communities with responsive governance.
            </p>
          </div>
          <div>
            <h5 className="footer-links-title">Quick Links</h5>
            <ul className="footer-links">
              <li><a href="/">Home</a></li>
              <li><a href="/dashboard">Dashboard</a></li>
              <li><a href="/dashboard/history">Track Grievance</a></li>
              <li><a href="/file-complaint">File a Complaint</a></li>
            </ul>
          </div>
          <div>
            <h5 className="footer-links-title">Support & Info</h5>
            <ul className="footer-links">
              <li><a href="#faq">Frequently Asked Questions</a></li>
              <li><a href="#helpdesk">National Grievance Helpdesk</a></li>
              <li><a href="#privacy">Privacy & Terms</a></li>
              <li><a href="#contact">Contact District Nodal Officers</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Nagrik Setu Portal. Department of Administrative Reforms & Public Grievances.</p>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            Built for civic impact <Heart size={14} style={{ color: 'var(--color-danger)', fill: 'var(--color-danger)' }} />
          </p>
        </div>
      </div>
    </footer>
  );
}
