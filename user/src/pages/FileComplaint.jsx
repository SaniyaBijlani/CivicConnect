// FileComplaint.jsx - Submit a Civic Grievance
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockApi } from '../data/mockApi';
import TicketStub from '../components/TicketStub';
import { 
  Sparkles, 
  MapPin, 
  FileText, 
  UploadCloud, 
  CheckCircle, 
  ArrowRight, 
  HelpCircle,
  X,
  Plus
} from 'lucide-react';

export default function FileComplaint({ onAddComplaint }) {
  const navigate = useNavigate();
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  
  // Real-time states
  const [detectedDept, setDetectedDept] = useState('General Administration');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);

  // Live department classification as description changes
  useEffect(() => {
    if (description.trim().length > 3) {
      const dept = mockApi.classifyDepartment(description);
      setDetectedDept(dept);
    } else {
      setDetectedDept('General Administration');
    }
  }, [description]);

  // Handle Photo selection
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
      setPhotoPreview('');
    }
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (description.trim().length < 15 || location.trim().length < 5) return;

    setIsSubmitting(true);
    
    const newComplaint = {
      description,
      location,
      department: detectedDept,
      photoUrl: photoPreview // Use local object URL for visual representation
    };

    try {
      const ticket = await mockApi.addComplaint(newComplaint);
      onAddComplaint(ticket); // Update parent state immediately
      setSubmittedTicket(ticket);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = description.trim().length >= 15 && location.trim().length >= 5;

  // Render Confirmation State if submitted successfully
  if (submittedTicket) {
    return (
      <div className="confirmation-card" style={{ animation: 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <CheckCircle size={56} className="confirmation-success-icon" />
        <h2 style={{ fontSize: '1.8rem', color: 'var(--color-primary-dark)', marginBottom: '0.5rem' }}>
          Grievance Logged Successfully
        </h2>
        <p className="text-secondary" style={{ fontSize: '0.95rem', marginBottom: '2rem' }}>
          Your complaint has been successfully auto-routed by our system. An official token has been generated below:
        </p>

        {/* Display new Ticket Stub */}
        <div style={{ textAlign: 'left', marginBottom: '2rem' }}>
          <TicketStub complaint={submittedTicket} onClick={() => {}} />
        </div>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button 
            className="btn btn-secondary" 
            onClick={() => navigate('/dashboard')}
          >
            Go to Dashboard
          </button>
          <button 
            className="btn btn-primary" 
            onClick={() => navigate('/dashboard/history')}
          >
            Track Grievances
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  // Live preview mockup object
  const previewComplaintMock = {
    id: "NS-2026-PREVIEW",
    title: description.trim().length > 0 ? (description.length > 40 ? description.substring(0, 40) + "..." : description) : "Brief title of the issue",
    description: description.trim().length > 0 ? description : "Type below to see your complaint summary populated in real-time...",
    department: detectedDept,
    location: location.trim().length > 0 ? location : "Awaiting location input",
    date: new Date().toISOString().split('T')[0],
    status: "Submitted"
  };

  return (
    <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
      
      {/* Header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '2rem', color: 'var(--color-primary-dark)', margin: 0 }}>
          File a Grievance
        </h2>
        <p className="text-secondary" style={{ marginTop: '0.25rem' }}>
          Submit public complaints regarding roads, sanitation, water, or electricity. Explain naturally; we route it correctly.
        </p>
      </div>

      {/* Two Column Layout */}
      <div className="complaint-layout">
        
        {/* Left Column: Form */}
        <div className="card">
          <form onSubmit={handleSubmit}>
            
            {/* Description Area */}
            <div className="form-group">
              <label htmlFor="description" className="form-label">
                1. Describe the Grievance <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <textarea
                id="description"
                className="form-control form-textarea"
                placeholder="Explain the problem in detail. E.g. 'Large pothole filled with rainwater outside Indiranagar metro station causing traffic bottleneck. Vehicles are slipping while trying to navigate around it.'"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
              <div className="form-hint" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Minimum 15 characters describing the issue.</span>
                <strong style={{ color: description.length >= 15 ? 'var(--color-success)' : 'var(--color-text-secondary)' }}>
                  {description.length} chars
                </strong>
              </div>
            </div>

            {/* AI Classifier Live Banner */}
            <div className="ai-badge-box">
              <div className="ai-badge-left">
                <Sparkles size={16} className="ai-sparkle-icon" />
                <span>Simulated AI Classification:</span>
              </div>
              <span className="ai-detected-dept">
                {detectedDept}
              </span>
            </div>

            {/* Location Area */}
            <div className="form-group">
              <label htmlFor="location" className="form-label">
                2. Location Details <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <input
                id="location"
                type="text"
                className="form-control"
                placeholder="E.g. Main Market St, Ward 15, Indiranagar, Bengaluru"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
              <div className="form-hint">Provide landmark, ward name, or postal area. (Min. 5 characters)</div>
            </div>

            {/* Image Upload Area */}
            <div className="form-group">
              <label className="form-label">
                3. Attach Supporting Evidence <span style={{ fontWeight: 400, color: 'var(--color-text-secondary)' }}>(Optional)</span>
              </label>
              
              {!photoPreview ? (
                <label className="file-upload-box">
                  <UploadCloud size={32} style={{ color: 'var(--color-primary)' }} />
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                    Click to browse files
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                    Support for PNG, JPG, or JPEG (Max 5MB)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="file-upload-input"
                    onChange={handlePhotoChange}
                  />
                </label>
              ) : (
                <div style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--color-border)', height: '180px' }}>
                  <img 
                    src={photoPreview} 
                    alt="Citizen evidence preview" 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                  <button
                    type="button"
                    onClick={removePhoto}
                    style={{ position: 'absolute', top: '10px', right: '10px', backgroundColor: 'rgba(28, 35, 51, 0.8)', border: 'none', color: '#ffffff', padding: '0.25rem', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>

            {/* Form Actions */}
            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/dashboard')}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!isFormValid || isSubmitting}
              >
                {isSubmitting ? "Routing..." : "Submit Grievance"}
              </button>
            </div>

          </form>
        </div>

        {/* Right Column: Dynamic Preview Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Live Preview Stub */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span className="text-secondary" style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Real-time Token Receipt Preview
            </span>
            <div style={{ opacity: isFormValid ? 1 : 0.7, transition: 'opacity 0.2s' }}>
              <TicketStub complaint={previewComplaintMock} onClick={() => {}} />
            </div>
          </div>

          {/* Submission Guidance */}
          <div className="card" style={{ backgroundColor: 'rgba(21, 80, 107, 0.03)' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', marginBottom: '0.5rem' }}>
              <HelpCircle size={16} style={{ color: 'var(--color-primary)' }} />
              Filing Instructions
            </h4>
            <ul style={{ paddingLeft: '1.2rem', fontSize: '0.85rem', color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <li>Explain what the issue is, how long it has been present, and who it is affecting.</li>
              <li>Always check the classified department before submission. If incorrect, refine the wording in your description.</li>
              <li>Upload a clear photo to help inspectors verify the report quickly.</li>
            </ul>
          </div>

        </div>

      </div>

    </div>
  );
}