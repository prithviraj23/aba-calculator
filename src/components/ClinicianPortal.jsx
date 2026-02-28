import React, { useState } from 'react';
import { calculateNecessityHours } from '../engine/NecessityCalculator';
import { getInsurerJustification } from '../engine/LanguageLibrary';

const ClinicianPortal = ({ patientData, setPatientData }) => {
    const [narrative, setNarrative] = useState("");
    const [calculation, setCalculation] = useState({ hours: 0, tier: "Tier 1 (Focused)", color: "var(--primary-light)" });

    const handleDataChange = (field, value, isScore = false) => {
        let newData = { ...patientData };
        if (isScore) {
            newData.scores = { ...newData.scores, [field]: value };
        } else {
            newData[field] = value;
        }

        // Auto calculate hours immediately for visualization
        const calc = calculateNecessityHours(newData.scores, newData.payer);

        // Auto-sync requested hours when clinical data changes
        // Only do this if they change a score or a payer, not just typing their name
        if (field !== 'name' && field !== 'diagnosis') {
            newData.requestedHours = calc.hours;
        }

        setPatientData(newData);
        setCalculation(calc);
    };

    const handleGenerate = () => {
        const text = getInsurerJustification(
            calculation.hours,
            patientData.scores,
            patientData.diagnosis,
            patientData.name,
            patientData.payer
        );
        setNarrative(text);
    };

    const renderScoring = (domain, label) => (
        <div className="input-group">
            <label className="input-label">{label}</label>
            <div className="scoring-group">
                {[1, 2, 3, 4, 5].map(num => (
                    <button
                        key={num}
                        className={`score-btn ${patientData.scores[domain] === num ? 'active' : ''}`}
                        onClick={() => handleDataChange(domain, num, true)}
                    >
                        {num}
                    </button>
                ))}
            </div>
        </div>
    );

    // Dynamic dial rotation
    // Max hours is 40. We map 0-40 to -135deg to +135deg (total 270deg sweep)
    const rotation = -135 + (calculation.hours / 40) * 270;

    return (
        <div className="main-grid">
            {/* Assessment Column */}
            <div className="glass-panel">
                <h2 className="card-title">FUNCTIONAL IMPAIRMENT ASSESSMENT</h2>

                <div className="input-group">
                    <label className="input-label">Patient Name</label>
                    <input
                        type="text"
                        className="input-field"
                        value={patientData.name}
                        onChange={e => handleDataChange('name', e.target.value)}
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Diagnosis</label>
                    <input
                        type="text"
                        className="input-field"
                        value={patientData.diagnosis}
                        onChange={e => handleDataChange('diagnosis', e.target.value)}
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Target Payer (Insurance)</label>
                    <select
                        className="input-field"
                        value={patientData.payer}
                        onChange={e => handleDataChange('payer', e.target.value)}
                        style={{ cursor: 'pointer', appearance: 'auto' }}
                    >
                        <option value="UHC">UnitedHealthcare (Optum)</option>
                        <option value="Aetna">Aetna</option>
                        <option value="Medicaid">Medicaid (EPSDT)</option>
                    </select>
                </div>

                <h3 className="input-label" style={{ marginTop: '2rem', color: 'var(--accent-primary)' }}>Clinical Scoring (1-5)</h3>
                {renderScoring('socialCommunication', 'Social Communication & Interaction')}
                {renderScoring('restrictiveBehaviors', 'Restrictive & Repetitive Behaviors')}

                <div className="input-group">
                    <label className="input-label">Adaptive Behavior Composite (Standard Score)</label>
                    <input
                        type="number"
                        className="input-field"
                        value={patientData.scores.adaptiveBehaviorComposite}
                        onChange={e => handleDataChange('adaptiveBehaviorComposite', parseInt(e.target.value), true)}
                    />
                </div>
            </div>

            {/* Recommended Hours Column */}
            <div className="glass-panel">
                <h2 className="card-title">RECOMMENDED ABA HOURS / WEEK</h2>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                    {calculation.tier}
                </div>

                <div className="dial-container">
                    <div className="dial-circle">
                        <div className="dial-track"></div>
                        {/* The colored border indicating value */}
                        <div
                            className="dial-value"
                            style={{
                                transform: `rotate(${rotation}deg)`,
                                borderTopColor: calculation.color,
                                borderRightColor: calculation.color
                            }}
                        ></div>
                        <div className="dial-inner">
                            <span className="dial-number">{calculation.hours}</span>
                            <span className="dial-label" style={{ color: calculation.color }}>Target Hrs</span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '200px', marginTop: '1rem', color: '#94a3b8', fontSize: '0.8rem' }}>
                        <span>0</span>
                        <span>40</span>
                    </div>
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <h3 className="input-label" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Transparent Calculation Engine</h3>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem', background: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                        <strong>Formula:</strong> Total Hours = (Social Score × 3) + (Restrictive Score × 2.5) + Adaptive Gap Allowance
                        <br />
                        <em>*Capped at 40 hrs/wk per medical necessity guidelines.</em>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem', alignItems: 'center' }}>
                        <span className="tooltip" style={{ color: 'var(--text-main)', fontWeight: 500 }}>
                            Social Deficits Base
                            <span className="tooltip-text">
                                <strong>{calculation.breakdown?.rules?.name || patientData.payer} Policy:</strong><br />
                                Social Communication Score × {calculation.breakdown?.rules?.socialMultiplier || 3} multiplier.<br />
                                Core deficits are heavily weighted.
                            </span>
                        </span>
                        <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginRight: '0.5rem' }}>
                                {patientData.scores.socialCommunication} × {calculation.breakdown?.rules?.socialMultiplier || 3} =
                            </span>
                            <span style={{ fontWeight: 600 }}>{calculation.breakdown?.socialHours || (patientData.scores.socialCommunication * 3)} hrs</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem', alignItems: 'center' }}>
                        <span className="tooltip" style={{ color: 'var(--text-main)', fontWeight: 500 }}>
                            Restrictive Behaviors
                            <span className="tooltip-text">
                                <strong>{calculation.breakdown?.rules?.name || patientData.payer} Policy:</strong><br />
                                Restrictive Behavior Score × {calculation.breakdown?.rules?.restrictiveMultiplier || 2.5} multiplier.<br />
                                Accounts for 1:1 safety and behavioral barrier management.
                            </span>
                        </span>
                        <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginRight: '0.5rem' }}>
                                {patientData.scores.restrictiveBehaviors} × {calculation.breakdown?.rules?.restrictiveMultiplier || 2.5} =
                            </span>
                            <span style={{ fontWeight: 600 }}>{calculation.breakdown?.restrictiveHours || (patientData.scores.restrictiveBehaviors * 2.5)} hrs</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', marginBottom: '0.75rem' }}>
                        <span className="tooltip" style={{ color: 'var(--text-main)', fontWeight: 500 }}>
                            Adaptive Gap Allowance
                            <span className="tooltip-text">
                                <strong>{calculation.breakdown?.rules?.name || patientData.payer} Policy:</strong><br />
                                Baseline hours allowed for fundamental self-care/safety training based on standard deviation gaps.
                            </span>
                        </span>
                        <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginRight: '0.5rem' }}>
                                STD {patientData.scores.adaptiveBehaviorComposite}
                                {patientData.scores.adaptiveBehaviorComposite < 70 ? ' (<70)' : patientData.scores.adaptiveBehaviorComposite < 85 ? ' (<85)' : ' (≥85)'} =
                            </span>
                            <span style={{ fontWeight: 600 }}>
                                {calculation.breakdown?.adaptiveHours || 0} hrs
                            </span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                        <span className="tooltip" style={{ borderBottom: 'none' }}>
                            Calculated Base
                            <span className="tooltip-text" style={{ bottom: '100%', left: '0', marginLeft: '0' }}>
                                <strong>{calculation.breakdown?.rules?.name || patientData.payer} Policy:</strong><br />
                                Maximum standard hours allowed: {calculation.breakdown?.rules?.maxHours || 40} hrs/wk.
                                <br /><br />
                                <em>{calculation.breakdown?.rules?.notes}</em>
                            </span>
                        </span>
                        <span>
                            {calculation.hours} hrs
                        </span>
                    </div>

                    <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '2px dashed var(--accent-light)' }}>
                        <div className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label" style={{ color: 'var(--accent-primary)', fontSize: '1rem' }}>Final Requested Hours (Override)</label>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                                You may request more or fewer hours than the strict calculation, but deviations will be flagged for review.
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <input
                                    type="number"
                                    className="input-field"
                                    style={{ width: '100px', fontSize: '1.1rem', fontWeight: 'bold' }}
                                    value={patientData.requestedHours}
                                    onChange={e => setPatientData({ ...patientData, requestedHours: parseFloat(e.target.value) || 0 })}
                                />
                                <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>hrs / wk</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Narrative Generater Column */}
            <div className="glass-panel">
                <h2 className="card-title">MEDICAL NECESSITY JUSTIFICATION</h2>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                    Dynamically generated clinical rationale adhering to payer-specific language requirements.
                </div>

                <div className="narrative-box">
                    {narrative || (
                        <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>
                            Enter patient data and click generate to create medical necessity narrative.
                        </span>
                    )}
                </div>

                <button className="generate-btn" onClick={handleGenerate}>
                    Generate Narrative
                </button>
            </div>
        </div>
    );
};

export default ClinicianPortal;
