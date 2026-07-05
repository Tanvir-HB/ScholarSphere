import { useState, useEffect, useContext, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Toast from '../components/Toast';

function ConfirmModal({ answeredCount, totalQuestions, onConfirm, onCancel }) {
    return (
        <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(5px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9998
        }}>
            <div className="glass-panel" style={{ maxWidth: '400px', width: '90%', textAlign: 'center' }}>
                <i className="ph-fill ph-paper-plane-tilt" style={{ fontSize: '2.5rem', color: 'var(--accent-teal)', marginBottom: '1rem', display: 'block' }}></i>
                <h3 style={{ marginBottom: '0.5rem' }}>Submit Exam?</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                    You answered <strong style={{ color: 'var(--text-primary)' }}>{answeredCount}</strong> out of <strong style={{ color: 'var(--text-primary)' }}>{totalQuestions}</strong> questions.
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button onClick={onCancel} style={{ padding: '0.7rem 1.5rem', borderRadius: '20px', border: '1px solid var(--border-color)', background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer' }}>Review</button>
                    <button onClick={onConfirm} className="btn-primary">Submit</button>
                </div>
            </div>
        </div>
    );
}

export default function TakeExam() {
    const { examId } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [exam, setExam] = useState(null);
    const [loading, setLoading] = useState(true);
    const [answers, setAnswers] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0);
    const [examStarted, setExamStarted] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [toast, setToast] = useState({ message: '', type: 'error' });
    const timerRef = useRef(null);

    const showToast = (message, type = 'error') => setToast({ message, type });
    const clearToast = () => setToast({ message: '', type: 'error' });

    useEffect(() => {
        const fetchExam = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`http://localhost:5000/api/exams/${examId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setExam(data.data.exam);
                    setTimeLeft(data.data.exam.duration * 60);
                } else {
                    showToast('Could not load exam');
                    setTimeout(() => navigate('/exams'), 1500);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        if (user) fetchExam();
    }, [examId, user]);

    // Countdown timer — only starts when examStarted is true
    useEffect(() => {
        if (!examStarted || timeLeft <= 0) return;
        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current);
                    handleSubmit(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timerRef.current);
    }, [examStarted]);

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const selectAnswer = (questionId, optionIndex) => {
        setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
    };

    const handleSubmit = async (autoSubmit = false) => {
        if (submitting) return;
        if (!autoSubmit) {
            setShowConfirm(true);
            return;
        }
        doSubmit();
    };

    const doSubmit = async () => {
        setShowConfirm(false);
        setSubmitting(true);

        const answersArray = Object.entries(answers).map(([questionId, selectedOption]) => ({
            questionId,
            selectedOption
        }));

        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/exams/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ examId, answers: answersArray })
            });
            if (res.ok) {
                const data = await res.json();
                const result = data.data.result;
                navigate(`/exam-result/${result._id}`);
            } else {
                const err = await res.json();
                showToast(err.message || 'Submission failed');
                setSubmitting(false);
            }
        } catch (err) {
            console.error(err);
            showToast('Network error');
            setSubmitting(false);
        }
    };

    if (loading) return <div style={{ color: 'var(--text-primary)', textAlign: 'center', marginTop: '4rem' }}>Loading exam...</div>;
    if (!exam) return <div style={{ color: 'var(--text-primary)', textAlign: 'center', marginTop: '4rem' }}>Exam not found</div>;

    const answeredCount = Object.keys(answers).length;
    const totalQuestions = exam.questions?.length || 0;
    const isTimeWarning = timeLeft < 60;

    // ─── START SCREEN ───
    if (!examStarted) {
        return (
            <div style={{ padding: '6rem 2rem', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
                <div className="glass-panel" style={{ padding: '3rem 2rem' }}>
                    <div style={{
                        width: '80px', height: '80px', borderRadius: '50%',
                        background: 'rgba(0, 224, 176, 0.1)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem'
                    }}>
                        <i className="ph-fill ph-file-text" style={{ fontSize: '3rem', color: 'var(--accent-teal)' }}></i>
                    </div>

                    <h1 style={{ marginBottom: '0.5rem', fontSize: '1.8rem' }}>{exam.title}</h1>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                        <span><i className="ph ph-timer"></i> {exam.duration} mins</span>
                        <span><i className="ph ph-check-circle"></i> {exam.totalMarks} Marks</span>
                        <span><i className="ph ph-list-numbers"></i> {totalQuestions} Questions</span>
                    </div>

                    <div style={{
                        background: 'rgba(255, 200, 0, 0.08)', border: '1px solid rgba(255, 200, 0, 0.2)',
                        borderRadius: '12px', padding: '1.2rem', textAlign: 'left', marginBottom: '2rem'
                    }}>
                        <h3 style={{ color: '#ffcc00', marginBottom: '0.8rem', fontSize: '0.95rem' }}>
                            <i className="ph ph-warning"></i> Instructions
                        </h3>
                        <ul style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', paddingLeft: '1.2rem', lineHeight: '1.8' }}>
                            <li>The timer will start immediately after you click "Start Exam".</li>
                            <li>You cannot pause the exam once started.</li>
                            <li>The exam will auto-submit when the time runs out.</li>
                            <li>Select one answer per question.</li>
                        </ul>
                    </div>

                    <button
                        className="btn-primary"
                        onClick={() => setExamStarted(true)}
                        style={{ padding: '1rem 3rem', fontSize: '1.1rem', width: '100%' }}
                    >
                        <i className="ph ph-play"></i> Start Exam
                    </button>
                </div>
            </div>
        );
    }

    // ─── EXAM INTERFACE ───
    return (
        <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
            {/* Sticky Header */}
            <div style={{
                position: 'sticky', top: '70px', zIndex: 50,
                background: 'var(--card-bg)', backdropFilter: 'blur(10px)',
                borderRadius: '16px', padding: '1.2rem 2rem',
                border: '1px solid var(--border-color)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem'
            }}>
                <div>
                    <h2 style={{ color: 'var(--text-primary)', fontSize: '1.2rem', marginBottom: '0.3rem' }}>{exam.title}</h2>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {answeredCount}/{totalQuestions} answered
                    </span>
                </div>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <div style={{
                        background: isTimeWarning ? 'rgba(255,60,60,0.15)' : 'rgba(0, 224, 176, 0.1)',
                        color: isTimeWarning ? '#ff3c3c' : 'var(--accent-teal)',
                        padding: '0.6rem 1.2rem', borderRadius: '10px',
                        fontWeight: 'bold', fontSize: '1.3rem', fontFamily: 'monospace',
                        animation: isTimeWarning ? 'pulse 1s infinite' : 'none'
                    }}>
                        <i className="ph ph-timer"></i> {formatTime(timeLeft)}
                    </div>
                    <button
                        className="btn-primary"
                        onClick={() => handleSubmit(false)}
                        disabled={submitting}
                        style={{ padding: '0.7rem 1.5rem' }}
                    >
                        {submitting ? 'Submitting...' : 'Submit'}
                    </button>
                </div>
            </div>

            {/* Questions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {exam.questions.map((q, idx) => (
                    <div key={q._id} className="glass-panel" style={{ padding: '1.5rem 2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <h3 style={{ color: 'var(--text-primary)' }}>
                                <span style={{ color: 'var(--accent-teal)', marginRight: '0.5rem' }}>Q{idx + 1}.</span>
                                {q.questionText}
                            </h3>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                                {q.marks || 1} mark{(q.marks || 1) > 1 ? 's' : ''}
                            </span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                            {q.options.map((opt, optIdx) => {
                                const isSelected = answers[q._id] === optIdx;
                                return (
                                    <button
                                        key={optIdx}
                                        type="button"
                                        onClick={() => selectAnswer(q._id, optIdx)}
                                        style={{
                                            padding: '1rem',
                                            borderRadius: '10px',
                                            border: `2px solid ${isSelected ? 'var(--accent-teal)' : 'var(--border-color)'}`,
                                            background: isSelected ? 'rgba(0, 224, 176, 0.1)' : 'var(--input-bg)',
                                            color: isSelected ? 'var(--accent-teal)' : 'var(--text-primary)',
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                            fontSize: '0.95rem',
                                            transition: 'all 0.2s',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.8rem'
                                        }}
                                    >
                                        <span style={{
                                            width: '28px', height: '28px', borderRadius: '50%',
                                            border: `2px solid ${isSelected ? 'var(--accent-teal)' : 'var(--border-color)'}`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: '0.8rem', fontWeight: 'bold', flexShrink: 0,
                                            background: isSelected ? 'var(--accent-teal)' : 'var(--card-bg)',
                                            color: isSelected ? '#000' : 'var(--text-secondary)'
                                        }}>
                                            {String.fromCharCode(65 + optIdx)}
                                        </span>
                                        {opt}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* Bottom Submit */}
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <button
                    className="btn-primary"
                    onClick={() => handleSubmit(false)}
                    disabled={submitting}
                    style={{ padding: '1rem 3rem', fontSize: '1.1rem' }}
                >
                    {submitting ? 'Submitting...' : `Submit Exam (${answeredCount}/${totalQuestions})`}
                </button>
            </div>

            {showConfirm && (
                <ConfirmModal
                    answeredCount={answeredCount}
                    totalQuestions={totalQuestions}
                    onConfirm={() => { clearInterval(timerRef.current); doSubmit(); }}
                    onCancel={() => setShowConfirm(false)}
                />
            )}

            <Toast message={toast.message} type={toast.type} onClose={clearToast} />
        </div>
    );
}
