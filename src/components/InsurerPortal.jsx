import React, { useState } from 'react';
import { calculateNecessityHours } from '../engine/NecessityCalculator';
import { languageLibrary } from '../engine/LanguageLibrary';
import { AlertTriangle, CheckCircle, Info } from 'lucide-react';

const InsurerPortal = ({ patientData }) => {
    const [analysis, setAnalysis] = useState(null);

    // Mock submission data
    const calculation = calculateNecessityHours(patientData.scores, patientData.payer);
    const submittedHours = patientData.requestedHours || calculation.hours;
    const breakdown = calculation.breakdown;

    const analyzeSubmission = () => {
        const flags = [];

        // Check 1: Requested vs Calculated Cap
        if (submittedHours > calculation.hours) {
            const difference = submittedHours - calculation.hours;
            flags.push({
                type: 'critical',
                title: 'Hours Exceed Policy Calculation',
                desc: `Provider requested ${submittedHours} hrs, but ${patientData.payer} policy mathematically justifies a maximum of ${calculation.hours} hrs based on submitted functional scores. (${difference} hrs unsupported).`
            });
        }

        // Check 2: High Adaptive Functioning limits
        if (patientData.scores.adaptiveBehaviorComposite >= 85 && submittedHours > (breakdown.socialHours + breakdown.restrictiveHours + breakdown.adaptiveHours)) {
            flags.push({
                type: 'warning',
                title: 'Intensity Discrepancy (Adaptive)',
                desc: `Patient has standard adaptive scores (≥85). The requested intensity exceeds the calculated allowance for core deficits under ${patientData.payer} policy.`
            });
        }

        // Check 3: High Risk Behavior Flag
        if (patientData.scores.restrictiveBehaviors >= 4) {
            flags.push({
                type: 'info',
                title: 'High Risk Behavior Flagged',
                desc: `Review indicates severe restrictive/repetitive behaviors. ${patientData.payer} policy correctly applies a ${breakdown.rules.restrictiveMultiplier}x weighting multiplier for this severity.`
            });
        }

        setAnalysis(flags);
    };

    return (
        <div className="main-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>

            {/* Review Column */}
            <div className="glass-panel">
                <h2 className="card-title">AUTHORIZATION REVIEW QUEUE</h2>

                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                        <span style={{ fontWeight: '700' }}>{patientData.name || 'Alex R.'}</span>
                        <span className="status-badge" style={{ background: '#e0e7ff', color: '#4f46e5' }}>Pending Review</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.9rem', marginBottom: '1rem' }}>
                        <div>
                            <div style={{ color: 'var(--text-muted)' }}>Diagnosis</div>
                            <div style={{ fontWeight: '600' }}>{patientData.diagnosis || 'ASD'}</div>
                        </div>
                        <div>
                            <div style={{ color: 'var(--text-muted)' }}>Requested Hours</div>
                            <div style={{ fontWeight: '700', color: 'var(--accent-primary)', fontSize: '1.1rem' }}>{submittedHours} / wk</div>
                        </div>
                    </div>

                    <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', fontSize: '0.85rem' }}>
                        <strong>Submitted Functional Scores & Calculation:</strong>
                        <div style={{ background: 'white', padding: '0.75rem', borderRadius: '6px', border: '1px dashed #cbd5e1', marginTop: '0.5rem', marginBottom: '0.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                <span className="tooltip">
                                    Social Comm ({patientData.scores.socialCommunication}/5) × {breakdown?.rules?.socialMultiplier || 3}
                                    <span className="tooltip-text">
                                        <strong>{breakdown?.rules?.name || patientData.payer || 'Payer'} Policy:</strong><br />
                                        Social Communication Score × {breakdown?.rules?.socialMultiplier || 3} multiplier.<br />
                                    </span>
                                </span>
                                <strong>{breakdown?.socialHours || (patientData.scores.socialCommunication * 3)} hrs</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                <span className="tooltip">
                                    Restrictive Bx ({patientData.scores.restrictiveBehaviors}/5) × {breakdown?.rules?.restrictiveMultiplier || 2.5}
                                    <span className="tooltip-text">
                                        <strong>{breakdown?.rules?.name || patientData.payer || 'Payer'} Policy:</strong><br />
                                        Restrictive Behavior Score × {breakdown?.rules?.restrictiveMultiplier || 2.5} multiplier.<br />
                                    </span>
                                </span>
                                <strong>{breakdown?.restrictiveHours || (patientData.scores.restrictiveBehaviors * 2.5)} hrs</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                <span className="tooltip">
                                    Adaptive Std Score ({patientData.scores.adaptiveBehaviorComposite}) Gap
                                    <span className="tooltip-text">
                                        <strong>{breakdown?.rules?.name || patientData.payer || 'Payer'} Policy:</strong><br />
                                        Baseline hours allowed for fundamental self-care/safety training based on standard deviation gaps.
                                    </span>
                                </span>
                                <strong>{breakdown?.adaptiveHours || 0} hrs</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #e2e8f0', paddingTop: '0.25rem', marginTop: '0.25rem' }}>
                                <strong className="tooltip">
                                    Calculated Total (Capped at {breakdown?.rules?.maxHours || 40})
                                    <span className="tooltip-text" style={{ bottom: '100%', left: '0', marginLeft: '0' }}>
                                        <strong>{breakdown?.rules?.name || patientData.payer || 'Payer'} Policy:</strong><br />
                                        Maximum standard hours allowed: {breakdown?.rules?.maxHours || 40} hrs/wk.
                                        <br /><br />
                                        <em>{breakdown?.rules?.notes}</em>
                                    </span>
                                </strong>
                                <strong style={{ color: 'var(--accent-primary)' }}>{submittedHours} hrs</strong>
                            </div>
                        </div>
                    </div>
                </div>

                <button className="generate-btn" onClick={analyzeSubmission} style={{ marginTop: 0 }}>
                    Run Discrepancy Analysis
                </button>
            </div>

            {/* Analysis Column */}
            <div className="glass-panel">
                <h2 className="card-title">POLICY GAP & DISCREPANCY ANALYSIS</h2>

                {!analysis ? (
                    <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem 1rem', background: 'rgba(255,255,255,0.5)', borderRadius: '12px' }}>
                        Select a pending authorization and run analysis to cross-reference requested hours against submitted functional data and payer policy EN0499.
                    </div>
                ) : (
                    <div>
                        <div className="match-status">
                            {analysis.filter(f => f.type === 'critical').length > 0 ? (
                                <><AlertTriangle className="match-bad" /> <span>High Discrepancy Probability</span></>
                            ) : analysis.length > 0 ? (
                                <><Info className="match-warning" /> <span>Manual Review Recommended</span></>
                            ) : (
                                <><CheckCircle className="match-good" /> <span>High Probability of Approval</span></>
                            )}
                        </div>

                        <div className="analysis-panel">
                            <h3 style={{ fontSize: '0.95rem', marginBottom: '1rem', color: 'var(--text-main)' }}>Automated Flags</h3>

                            {analysis.length === 0 && (
                                <div className="flag-item" style={{ borderLeftColor: '#16a34a' }}>
                                    <div className="flag-title">Policy Aligned</div>
                                    <div className="flag-desc">Requested intensity ({submittedHours} hrs) is mathematically justified by submitted impairment scores.</div>
                                </div>
                            )}

                            {analysis.map((flag, idx) => (
                                <div key={idx} className="flag-item" style={{
                                    borderLeftColor: flag.type === 'critical' ? 'var(--danger)' :
                                        flag.type === 'warning' ? 'var(--warning)' : 'var(--accent-primary)'
                                }}>
                                    <div className="flag-title" style={{
                                        color: flag.type === 'critical' ? 'var(--danger)' : 'inherit'
                                    }}>{flag.title}</div>
                                    <div className="flag-desc">{flag.desc}</div>
                                </div>
                            ))}
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                            <button className="score-btn active" style={{ flex: 1, padding: '0.75rem', background: '#16a34a', borderColor: '#16a34a' }}>Approve Request</button>
                            <button className="score-btn" style={{ flex: 1, padding: '0.75rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}>Deny / Modify</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default InsurerPortal;
