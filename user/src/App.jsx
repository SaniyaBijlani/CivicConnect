// App.jsx - Main Application Routing and State Context
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import FileComplaint from './pages/FileComplaint';
import { mockApi } from './data/mockApi';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load complaints from our mock database layer on mount
  useEffect(() => {
    mockApi.getComplaints().then((data) => {
      setComplaints(data);
      setLoading(false);
    });
  }, []);

  // Update complaints state in memory (mockApi writes to localStorage inside)
  const handleAddComplaint = (newComplaint) => {
    setComplaints((prev) => [newComplaint, ...prev]);
  };

  if (loading) {
    return (
      <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--color-bg)' }}>
        <Loader2 className="ai-sparkle-icon" size={48} style={{ animation: 'spin 1.5s linear infinite' }} />
        <p className="text-secondary" style={{ marginTop: '1rem', fontFamily: 'var(--font-display)', fontWeight: 600 }}>
          Initializing Nagrik Setu Portal...
        </p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <Router>
      <div className="app-container">
        
        {/* Navigation Header */}
        <Navbar />

        {/* Page Content Body */}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard complaints={complaints} />} />
            <Route path="/dashboard/history" element={<History complaints={complaints} />} />
            <Route path="/file-complaint" element={<FileComplaint onAddComplaint={handleAddComplaint} />} />
          </Routes>
        </main>

        {/* Footer */}
        <Footer />

      </div>
    </Router>
  );
}
