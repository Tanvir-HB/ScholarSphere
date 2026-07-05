import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function ExamResult() {
    const { resultId } = useParams();
    const { user } = useContext(AuthContext);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchResult = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`http://localhost:5000/api/exams/results/${resultId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setResult(data.data.result);
                }
            } catch (err) { console.error(err); }
            finally { setLoading(false); }
        };
        if (user) fetchResult();
    }, [resultId, user]);

    if (loading) return <div style={{ color: 'var(--text-primary)', textAlign: 'center', marginTop: '4rem' }}>Loading result...</div>;
    if (!result) return <div style={{ color: 'var(--text-primary)', textAlign: 'center', marginTop: '4rem' }}>Result not found</div>;

    const exam = result.examId; // populated
    const passed = result.score >= (exam?.passMarks || 0);

    return (
        <div style={{ padding: '4rem 2rem', maxWidth: '900px', margin: '0 auto' }}>
            {/* Score Summary */}
            <div className="glass-panel" style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{
                    width: '100px', height: '100px', borderRadius: '50%',
                    background: passed ? 'rgba(0, 210, 135, 0.1)' : 'rgba(255, 60, 60, 0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 1.5rem', fontSize: '2.5rem', fontWeight: 'bold',
                    color: passed ? '#00d287' : '#ff3c3c'
                }}>
                    {result.score}
                </div>
                <h1 style={{ marginBottom: '0.5rem' }}>{passed ? '🎉 Passed!' : 'Not Passed'}</h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    {exam?.title || 'Exam'}
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap' }}>
                    <div style={{ padding: '1rem 2rem', background: 'var(--input-bg)', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
                        <strong style={{ color: 'var(--text-primary)', fontSize: '1.5rem' }}>{result.score}/{result.totalMarks}</strong>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Total Score</p>
                    </div>
                    <div style={{ padding: '1rem 2rem', background: 'rgba(0, 210, 135, 0.1)', borderRadius: '12px' }}>
                        <strong style={{ color: '#00d287', fontSize: '1.5rem' }}>{result.correctAnswers}</strong>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Correct</p>
                    </div>
                    <div style={{ padding: '1rem 2rem', background: 'rgba(255, 60, 60, 0.1)', borderRadius: '12px' }}>
                        <strong style={{ color: '#ff3c3c', fontSize: '1.5rem' }}>{result.wrongAnswers}</strong>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Wrong</p>
                    </div>
                </div>
            </div>

            {/* Solution Breakdown */}
            {exam?.questions && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <h2>Solution Breakdown</h2>
                    {exam.questions.map((q, idx) => {
                        const studentAnswer = result.answers?.find(a => a.questionId === q._id);
                        const isCorrect = studentAnswer?.isCorrect;
                        const selectedOpt = studentAnswer?.selectedOption;

                        return (
                            <div key={q._id} className="glass-panel" style={{ padding: '1.5rem 2rem', borderLeft: `4px solid ${isCorrect ? '#00d287' : '#ff3c3c'}` }}>
                                <h3 style={{ color: 'var(--text-primary)', marginBottom: '1rem' }}>
                                    <span style={{ color: isCorrect ? '#00d287' : '#ff3c3c', marginRight: '0.5rem' }}>
                                        <i className={`ph-fill ph-${isCorrect ? 'check-circle' : 'x-circle'}`}></i> Q{idx + 1}.
                                    </span>
                                    {q.questionText}
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                                    {q.options.map((opt, optIdx) => {
                                        const isCorrectAnswer = q.correctOption === optIdx;
                                        const isStudentPick = selectedOpt === optIdx;
                                        let bg = 'var(--input-bg)';
                                        let border = 'var(--border-color)';
                                        let color = 'var(--text-primary)';

                                        if (isCorrectAnswer) { bg = 'rgba(0, 210, 135, 0.15)'; border = '#00d287'; color = '#00d287'; }
                                        if (isStudentPick && !isCorrectAnswer) { bg = 'rgba(255, 60, 60, 0.15)'; border = '#ff3c3c'; color = '#ff3c3c'; }

                                        return (
                                            <div key={optIdx} style={{
                                                padding: '0.8rem 1rem', borderRadius: '10px',
                                                border: `1px solid ${border}`, background: bg, color,
                                                display: 'flex', alignItems: 'center', gap: '0.5rem'
                                            }}>
                                                <span style={{ fontWeight: 'bold' }}>{String.fromCharCode(65 + optIdx)}.</span> {opt}
                                                {isCorrectAnswer && <i className="ph-fill ph-check" style={{ marginLeft: 'auto', color: '#00d287' }}></i>}
                                                {isStudentPick && !isCorrectAnswer && <i className="ph-fill ph-x" style={{ marginLeft: 'auto', color: '#ff3c3c' }}></i>}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <Link to="/exams" className="btn-primary" style={{ padding: '1rem 2.5rem' }}>
                    <i className="ph ph-arrow-left"></i> Back to Exams
                </Link>
            </div>
        </div>
    );
}
