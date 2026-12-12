// Navbar.jsx - App Navigation Header
import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Landmark, Menu, X, User } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false); // mock login status

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleLoginClick = () => {
    setIsLoggedIn(!isLoggedIn);
    alert(isLoggedIn ? "Mock Logged Out successfully!" : "Mock Logged In successfully! (Citizen Profile Loaded)");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Brand Logo */}
        <Link to="/" className="navbar-brand">
          <Landmark className="ai-sparkle-icon" size={26} />
          Civic<span>Connect</span>
        </Link>

        {/* Hamburger Menu (Mobile) */}
        <button className="menu-toggle" onClick={toggleMenu} aria-label="Toggle Menu">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Links */}
        <div className={`navbar-menu ${isOpen ? 'mobile-open' : ''}`}>
          <NavLink 
            to="/" 
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            onClick={() => setIsOpen(false)}
            end
          >
            Home
          </NavLink>
          <NavLink 
            to="/dashboard" 
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            onClick={() => setIsOpen(false)}
            end
          >
            Dashboard
          </NavLink>
          <NavLink 
            to="/dashboard/history" 
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            onClick={() => setIsOpen(false)}
          >
            Complaint History
          </NavLink>
          <NavLink 
            to="/file-complaint" 
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            onClick={() => setIsOpen(false)}
          >
            File a Complaint
          </NavLink>

          {/* Actions */}
          <div className={`navbar-actions ${isOpen ? 'mobile-open' : ''}`}>
            <button className="nav-btn-login" onClick={handleLoginClick}>
              <User size={16} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              {isLoggedIn ? "Logout (RAHUL)" : "Login"}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
