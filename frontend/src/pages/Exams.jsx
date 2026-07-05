import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useSearchParams } from 'react-router-dom';
import Toast from '../components/Toast';

export default function Exams() {
    const { user } = useContext(AuthContext);
    const [exams, setExams] = useState([]);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState({ message: '', type: 'error' });
    const [searchParams] = useSearchParams();
    const filterCourseId = searchParams.get('courseId');

    const showToast = (message, type = 'error') => setToast({ message, type });
    const clearToast = () => setToast({ message: '', type: 'error' });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');

                // If filtering by a specific course, use the course-specific endpoint
                const examsUrl = filterCourseId
                    ? `http://localhost:5000/api/exams/course/${filterCourseId}`
                    : 'http://localhost:5000/api/exams';

                const [examsRes, resultsRes] = await Promise.all([
                    fetch(examsUrl, { headers: { 'Authorization': `Bearer ${token}` } }),
                    fetch('http://localhost:5000/api/exams/results/me', { headers: { 'Authorization': `Bearer ${token}` } })
                ]);

                if (examsRes.ok) {
                    const d = await examsRes.json();
                    setExams(d.data.exams || []);
                } else if (examsRes.status === 403) {
                    showToast('Enroll in this course to access its exams', 'warning');
                }
                if (resultsRes.ok) { const d = await resultsRes.json(); setResults(d.data.results || []); }
            } catch (error) {
                console.error('Failed to fetch exams', error);
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchData();
        else setLoading(false);
    }, [user, filterCourseId]);

    if (!user) return (
        <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-primary)' }}>
            Please <Link to="/login" className="btn-primary" style={{ display: 'inline-block', marginTop: '1rem' }}>Login</Link> to view exams.
        </div>
    );

    const getResultForExam = (examId) => results.find(r => (r.examId?._id || r.examId) === examId);

    // Group exams by course for the "all exams" view
    const groupedByCourse = exams.reduce((acc, exam) => {
        const cId = exam.courseId?._id || exam.courseId || 'unknown';
        const cTitle = exam.courseId?.title || 'Unknown Course';
        if (!acc[cId]) acc[cId] = { title: cTitle, exams: [] };
        acc[cId].exams.push(exam);
        return acc;
    }, {});

    const showGrouped = !filterCourseId && Object.keys(groupedByCourse).length > 0;

    return (
        <div style={{ padding: '4rem 2rem', maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                <h1>
                    {filterCourseId ? (
                        <>
                            <Link to="/exams" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 400 }}>
                                <i className="ph ph-arrow-left"></i> All Exams
                            </Link>
                            <br />
                        </>
                    ) : null}
                    Available <span style={{ color: 'var(--accent-teal)' }}>Exams</span>
                </h1>
            </div>

            {loading ? (
                <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    Loading exams...
                </div>
            ) : exams.length === 0 ? (
                <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem' }}>
                    <i className="ph ph-exam" style={{ fontSize: '4rem', color: 'var(--text-secondary)', marginBottom: '1rem', display: 'block' }}></i>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                        {filterCourseId ? 'No exams available for this course yet.' : 'No exams available for your enrolled courses.'}
                    </p>
                    <Link to="/dashboard" className="btn-primary">Return to Dashboard</Link>
                </div>
            ) : showGrouped ? (
                // Grouped by course view
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {Object.entries(groupedByCourse).map(([cId, group]) => (
                        <div key={cId} className="glass-panel">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                                <h2 style={{ fontSize: '1.3rem' }}>
                                    <i className="ph ph-graduation-cap" style={{ color: 'var(--accent-teal)', marginRight: '0.5rem' }}></i>
                                    {group.title}
                                </h2>
                                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                    {group.exams.length} exam(s)
                                </span>
                            </div>
                            <ExamList exams={group.exams} results={results} getResultForExam={getResultForExam} />
                        </div>
                    ))}
                </div>
            ) : (
                // Single course filtering view
                <div className="glass-panel">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <h2>Assessments</h2>
                        {results.length > 0 && (
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                <i className="ph ph-check-circle" style={{ color: '#00d287' }}></i> {results.length} attempt(s)
                            </span>
                        )}
                    </div>
                    <ExamList exams={exams} results={results} getResultForExam={getResultForExam} />
                </div>
            )}

            <Toast message={toast.message} type={toast.type} onClose={clearToast} />
        </div>
    );
}

function ExamList({ exams, results, getResultForExam }) {
    return (
        <div style={{ display: 'grid', gap: '1rem' }}>
            {exams.map((exam) => {
                const result = getResultForExam(exam._id);
                return (
                    <div key={exam._id} style={{
                        padding: '1.5rem',
                        background: 'var(--input-bg)',
                        border: `1px solid ${result ? 'rgba(0, 210, 135, 0.3)' : 'var(--border-color)'}`,
                        borderRadius: '12px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '1rem',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <div>
                            <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{exam.title}</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                <i className="ph ph-clock"></i> {exam.duration} min &nbsp;|&nbsp;
                                <i className="ph ph-trophy"></i> {exam.totalMarks} marks &nbsp;|&nbsp;
                                Pass: {exam.passMarks}
                            </p>
                            {result && (
                                <p style={{ fontSize: '0.85rem', color: result.score >= exam.passMarks ? '#00d287' : '#ff3c3c', marginTop: '0.5rem' }}>
                                    <i className={`ph ph-${result.score >= exam.passMarks ? 'check-circle' : 'x-circle'}`}></i>
                                    &nbsp;Score: {result.score}/{result.totalMarks} &nbsp;|&nbsp; Correct: {result.correctAnswers} &nbsp;|&nbsp; Wrong: {result.wrongAnswers}
                                </p>
                            )}
                        </div>
                        <div>
                            {result ? (
                                <Link to={`/exam-result/${result._id}`} className="btn-primary" style={{ background: 'rgba(0, 210, 135, 0.15)', color: '#00d287', padding: '0.7rem 1.5rem', border: '1px solid rgba(0,210,135,0.3)' }}>
                                    <i className="ph ph-eye"></i> View Solution
                                </Link>
                            ) : (
                                <Link to={`/take-exam/${exam._id}`} className="btn-primary" style={{ padding: '0.7rem 1.5rem' }}>
                                    <i className="ph ph-play"></i> Start Exam
                                </Link>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
