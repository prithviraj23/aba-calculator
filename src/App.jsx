import React, { useState } from 'react'
import ClinicianPortal from './components/ClinicianPortal'
import InsurerPortal from './components/InsurerPortal'
import { LayoutDashboard, Users, FileText, Settings, Activity } from 'lucide-react'

function App() {
  const [viewMode, setViewMode] = useState('clinician'); // clinician or insurer
  const [activeTab, setActiveTab] = useState('dashboard');

  // Shared state for demo purposes to pass data between portals easily
  const [patientData, setPatientData] = useState({
    name: "Alex R.",
    diagnosis: "ASD Level 2",
    payer: "UHC",
    requestedHours: 22.5, // Default calculation for UHC initial scores
    scores: {
      socialCommunication: 3,
      restrictiveBehaviors: 3,
      adaptiveBehaviorComposite: 75
    }
  });

  return (
    <div className="app-container">

      {/* View Toggle */}
      <div className="header-toggle">
        <div className="toggle-switch">
          <div
            className="toggle-slider"
            style={{ transform: viewMode === 'insurer' ? 'translateX(100%)' : 'translateX(0)' }}
          ></div>
          <button
            className={`toggle-btn ${viewMode === 'clinician' ? 'active' : ''}`}
            onClick={() => setViewMode('clinician')}
          >
            CLINICIAN VIEW
          </button>
          <button
            className={`toggle-btn ${viewMode === 'insurer' ? 'active' : ''}`}
            onClick={() => setViewMode('insurer')}
          >
            INSURER VIEW
          </button>
        </div>
      </div>

      {/* Main App Window */}
      <div className="main-dashboard">

        {/* Sidebar */}
        <aside className="sidebar">
          <div className="brand">
            <Activity style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />
            MEDNECT ABA
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </div>
            <div className={`nav-item ${activeTab === 'assessments' ? 'active' : ''}`} onClick={() => setActiveTab('assessments')}>
              <FileText size={20} />
              <span>Assessments</span>
            </div>
            <div className={`nav-item ${activeTab === 'patients' ? 'active' : ''}`} onClick={() => setActiveTab('patients')}>
              <Users size={20} />
              <span>{viewMode === 'clinician' ? 'Patients' : 'Members'}</span>
            </div>
            <div style={{ flexGrow: 1 }}></div>
            <div className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
              <Settings size={20} />
              <span>Settings</span>
            </div>
          </nav>

          <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
            <div style={{ width: 35, height: 35, borderRadius: '50%', background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
              {viewMode === 'clinician' ? 'SC' : 'IR'}
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{viewMode === 'clinician' ? 'Dr. Sarah Chen' : 'Insurer Reviewer'}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Online</div>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <main className="dashboard-content">
          <header className="top-bar">
            <div className="patient-info-bar">
              <span style={{ fontSize: '1.2rem', fontWeight: 600 }}>
                {viewMode === 'clinician' ? `Patient: ${patientData.name}` : `Authorizations Queue`}
              </span>
              <span className="status-badge">
                {viewMode === 'clinician' ? 'Assessment In Progress' : '3 Pending Initial Reviews'}
              </span>
            </div>
            <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>
              Date: {new Date().toLocaleDateString()}
            </div>
          </header>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {viewMode === 'clinician' ? (
              <ClinicianPortal patientData={patientData} setPatientData={setPatientData} />
            ) : (
              <InsurerPortal patientData={patientData} />
            )}
          </div>
        </main>

      </div>
    </div>
  )
}

export default App
