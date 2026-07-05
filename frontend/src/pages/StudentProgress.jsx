import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, ArcElement, Title, Tooltip, Legend, Filler
);

const API = 'http://localhost:5000';

export default function StudentProgress() {
    const { userId } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProgress = async () => {
            try {
                const res = await fetch(`${API}/api/exams/progress/${userId}`);
                if (res.ok) {
                    const json = await res.json();
                    setData(json.data);
                } else {
                    setError('Student not found');
                }
            } catch (err) {
                setError('Failed to load progress data');
            } finally {
                setLoading(false);
            }
        };
        fetchProgress();
    }, [userId]);

    if (loading) return (
        <div style={{ color: 'var(--text-primary)', textAlign: 'center', marginTop: '6rem' }}>
            <i className="ph ph-spinner" style={{ fontSize: '2rem', animation: 'spin 1s linear infinite', display: 'block', marginBottom: '1rem' }}></i>
            Loading progress...
        </div>
    );

    if (error || !data) return (
        <div style={{ color: 'var(--text-primary)', textAlign: 'center', marginTop: '6rem' }}>
            <i className="ph ph-warning-circle" style={{ fontSize: '3rem', color: '#ff4d4d', display: 'block', marginBottom: '1rem' }}></i>
            {error || 'Progress data not available'}
        </div>
    );

    const { student, results, stats } = data;

    // Chart data — percentage over time (Line chart)
    const lineLabels = results.map((r, i) => r.examId?.title?.substring(0, 20) || `Exam ${i + 1}`);
    const lineData = {
        labels: lineLabels,
        datasets: [{
            label: 'Score %',
            data: results.map(r => r.totalMarks > 0 ? Math.round((r.score / r.totalMarks) * 100) : 0),
            borderColor: '#00e0b0',
            backgroundColor: 'rgba(0, 224, 176, 0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#00e0b0',
            pointBorderColor: '#0a0e1a',
            pointBorderWidth: 2,
            pointRadius: 5,
            pointHoverRadius: 7,
        }]
    };

    const lineOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#1e293b',
                borderColor: '#334155',
                borderWidth: 1,
                titleColor: '#e2e8f0',
                bodyColor: '#94a3b8',
                padding: 12,
                displayColors: false,
                callbacks: {
                    label: (ctx) => `Score: ${ctx.raw}%`
                }
            }
        },
        scales: {
            y: {
                min: 0, max: 100,
                grid: { color: 'rgba(148, 163, 184, 0.1)' },
                ticks: { color: '#94a3b8', callback: v => v + '%' }
            },
            x: {
                grid: { display: false },
                ticks: { color: '#94a3b8', maxRotation: 45 }
            }
        }
    };

    // Bar chart — score vs total for each exam
    const barData = {
        labels: lineLabels,
        datasets: [
            {
                label: 'Score',
                data: results.map(r => r.score),
                backgroundColor: 'rgba(0, 224, 176, 0.7)',
                borderRadius: 6,
            },
            {
                label: 'Total Marks',
                data: results.map(r => r.totalMarks),
                backgroundColor: 'rgba(148, 163, 184, 0.3)',
                borderRadius: 6,
            }
        ]
    };

    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: { color: '#94a3b8', usePointStyle: true, pointStyle: 'circle' }
            },
            tooltip: {
                backgroundColor: '#1e293b',
                borderColor: '#334155',
                borderWidth: 1,
                titleColor: '#e2e8f0',
                bodyColor: '#94a3b8',
                padding: 12,
            }
        },
        scales: {
            y: {
                grid: { color: 'rgba(148, 163, 184, 0.1)' },
                ticks: { color: '#94a3b8' }
            },
            x: {
                grid: { display: false },
                ticks: { color: '#94a3b8', maxRotation: 45 }
            }
        }
    };

    // Doughnut — pass/fail ratio
    const doughnutData = {
        labels: ['Passed', 'Failed'],
        datasets: [{
            data: [stats.passedExams, stats.failedExams],
            backgroundColor: ['rgba(0, 210, 135, 0.8)', 'rgba(255, 77, 77, 0.8)'],
            borderColor: ['#00d287', '#ff4d4d'],
            borderWidth: 2,
            hoverOffset: 6,
        }]
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
            legend: {
                position: 'bottom',
                labels: { color: '#94a3b8', usePointStyle: true, pointStyle: 'circle', padding: 16 }
            }
        }
    };

    const statCards = [
        { label: 'Total Exams', value: stats.totalExams, color: '#3772ff', icon: 'ph-file-text' },
        { label: 'Average Score', value: `${stats.averagePercentage}%`, color: '#00e0b0', icon: 'ph-chart-line-up' },
        { label: 'Passed', value: stats.passedExams, color: '#00d287', icon: 'ph-check-circle' },
        { label: 'Failed', value: stats.failedExams, color: '#ff4d4d', icon: 'ph-x-circle' },
    ];

    return (
        <div style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
            {/* Header */}
            <div style={{
                background: 'var(--nav-bg)', borderBottom: '1px solid var(--border-color)',
                backdropFilter: 'blur(12px)', padding: '2.5rem 5%'
            }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        {/* Avatar */}
                        <div style={{
                            width: '80px', height: '80px', borderRadius: '50%',
                            border: '3px solid var(--accent-teal)', overflow: 'hidden',
                            background: 'var(--input-bg)', flexShrink: 0,
                            boxShadow: '0 0 0 4px rgba(0,224,176,0.15)'
                        }}>
                            {student.profileImage ? (
                                <img src={student.profileImage} alt={student.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <i className="ph-fill ph-user" style={{ fontSize: '2.5rem', color: 'var(--text-secondary)' }}></i>
                                </div>
                            )}
                        </div>

                        <div>
                            <p style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--accent-teal)', marginBottom: '0.3rem' }}>
                                <i className="ph ph-chart-bar"></i> Student Progress Report
                            </p>
                            <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.2rem' }}>
                                {student.name}
                            </h1>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                {student.school && <><i className="ph ph-buildings" style={{ marginRight: '0.3rem' }}></i>{student.school}</>}
                                {student.school && student.session && <span style={{ margin: '0 0.5rem' }}>•</span>}
                                {student.session && <><i className="ph ph-calendar" style={{ marginRight: '0.3rem' }}></i>Session: {student.session}</>}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div style={{ maxWidth: '1100px', margin: '2rem auto', padding: '0 5%' }}>

                {/* Stats Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                    {statCards.map(card => (
                        <div key={card.label} style={{
                            background: `${card.color}10`,
                            border: `1px solid ${card.color}40`,
                            borderRadius: '16px', padding: '1.5rem', textAlign: 'center',
                            transition: 'transform 0.2s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <i className={`ph-fill ${card.icon}`} style={{ fontSize: '1.5rem', color: card.color, display: 'block', marginBottom: '0.5rem' }}></i>
                            <h3 style={{ fontSize: '2rem', fontWeight: '800', color: card.color, marginBottom: '0.2rem' }}>{card.value}</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: '600' }}>{card.label}</p>
                        </div>
                    ))}
                </div>

                {results.length === 0 ? (
                    <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem' }}>
                        <i className="ph ph-exam" style={{ fontSize: '3rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '1rem' }}></i>
                        <p style={{ color: 'var(--text-secondary)' }}>No exam results yet.</p>
                    </div>
                ) : (
                    <>
                        {/* Charts Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                            {/* Line Chart */}
                            <div className="glass-panel">
                                <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)', fontSize: '1rem' }}>
                                    <i className="ph ph-chart-line-up" style={{ color: 'var(--accent-teal)', marginRight: '0.5rem' }}></i>
                                    Performance Trend
                                </h3>
                                <div style={{ height: '280px' }}>
                                    <Line data={lineData} options={lineOptions} />
                                </div>
                            </div>

                            {/* Doughnut */}
                            <div className="glass-panel">
                                <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)', fontSize: '1rem' }}>
                                    <i className="ph ph-chart-pie-slice" style={{ color: 'var(--accent-teal)', marginRight: '0.5rem' }}></i>
                                    Pass / Fail Ratio
                                </h3>
                                <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Doughnut data={doughnutData} options={doughnutOptions} />
                                </div>
                                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                                    Pass Rate: <strong style={{ color: '#00d287' }}>{stats.totalExams > 0 ? Math.round((stats.passedExams / stats.totalExams) * 100) : 0}%</strong>
                                </p>
                            </div>
                        </div>

                        {/* Bar Chart */}
                        <div className="glass-panel" style={{ marginBottom: '1.5rem' }}>
                            <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)', fontSize: '1rem' }}>
                                <i className="ph ph-chart-bar" style={{ color: 'var(--accent-teal)', marginRight: '0.5rem' }}></i>
                                Score Breakdown by Exam
                            </h3>
                            <div style={{ height: '300px' }}>
                                <Bar data={barData} options={barOptions} />
                            </div>
                        </div>

                        {/* Results Table */}
                        <div className="glass-panel">
                            <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)', fontSize: '1rem' }}>
                                <i className="ph ph-table" style={{ color: 'var(--accent-teal)', marginRight: '0.5rem' }}></i>
                                Detailed Results
                            </h3>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-primary)' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                                            {['#', 'Exam', 'Score', 'Total', 'Correct', 'Wrong', '%', 'Status', 'Date'].map(h => (
                                                <th key={h} style={{ padding: '0.8rem 0.7rem', color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {results.map((result, idx) => {
                                            const pct = result.totalMarks > 0 ? Math.round((result.score / result.totalMarks) * 100) : 0;
                                            const passMarks = result.examId?.passMarks || Math.round(result.totalMarks * 0.4);
                                            const passed = result.score >= passMarks;
                                            return (
                                                <tr key={result._id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }}
                                                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,224,176,0.03)'}
                                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                                >
                                                    <td style={{ padding: '0.8rem 0.7rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{idx + 1}</td>
                                                    <td style={{ padding: '0.8rem 0.7rem', fontWeight: '600', fontSize: '0.9rem' }}>{result.examId?.title || 'Exam'}</td>
                                                    <td style={{ padding: '0.8rem 0.7rem', fontWeight: '700', color: 'var(--accent-teal)' }}>{result.score}</td>
                                                    <td style={{ padding: '0.8rem 0.7rem' }}>{result.totalMarks}</td>
                                                    <td style={{ padding: '0.8rem 0.7rem', color: '#00d287' }}>{result.correctAnswers}</td>
                                                    <td style={{ padding: '0.8rem 0.7rem', color: '#ff4d4d' }}>{result.wrongAnswers}</td>
                                                    <td style={{ padding: '0.8rem 0.7rem', color: passed ? '#00d287' : '#ff4d4d', fontWeight: '700' }}>{pct}%</td>
                                                    <td style={{ padding: '0.8rem 0.7rem' }}>
                                                        <span style={{
                                                            padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700',
                                                            background: passed ? 'rgba(0,210,135,0.1)' : 'rgba(255,77,77,0.1)',
                                                            color: passed ? '#00d287' : '#ff4d4d'
                                                        }}>
                                                            {passed ? 'Pass' : 'Fail'}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '0.8rem 0.7rem', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                                                        {new Date(result.createdAt).toLocaleDateString('en-BD', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </div>

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}
