import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Toast from '../components/Toast';

function ConfirmModal({ message, onConfirm, onCancel }) {
    return (
        <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9998
        }}>
            <div className="glass-panel" style={{ maxWidth: '400px', width: '90%', textAlign: 'center' }}>
                <i className="ph-fill ph-trash" style={{ fontSize: '2.5rem', color: '#ff4d4d', marginBottom: '1rem', display: 'block' }}></i>
                <h3 style={{ marginBottom: '0.5rem' }}>Are you sure?</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>{message}</p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button onClick={onCancel} style={{ padding: '0.7rem 1.5rem', borderRadius: '20px', border: '1px solid var(--border-color)', background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer' }}>Cancel</button>
                    <button onClick={onConfirm} className="btn-primary" style={{ background: '#ff4d4d', color: '#fff' }}>Delete</button>
                </div>
            </div>
        </div>
    );
}

export default function AdminExams() {
    const { user } = useContext(AuthContext);
    const [exams, setExams] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingExam, setEditingExam] = useState(null);
    const [toast, setToast] = useState({ message: '', type: 'error' });
    const [confirmDelete, setConfirmDelete] = useState(null);

    const showToast = (message, type = 'error') => setToast({ message, type });
    const clearToast = () => setToast({ message: '', type: 'error' });

    const emptyQuestion = { questionText: '', options: ['', '', '', ''], correctOption: 0, marks: 1 };

    const [formData, setFormData] = useState({
        title: '', courseId: '', duration: 30, totalMarks: 10, passMarks: 4,
        questions: [{ ...emptyQuestion }]
    });

    const resetForm = () => {
        setFormData({ title: '', courseId: courses[0]?._id || '', duration: 30, totalMarks: 10, passMarks: 4, questions: [{ ...emptyQuestion }] });
        setEditingExam(null);
        setShowForm(false);
    };

    const fetchData = async () => {
        const token = localStorage.getItem('token');
        try {
            const [examsRes, coursesRes] = await Promise.all([
                fetch('http://localhost:5000/api/exams', { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch('http://localhost:5000/api/courses')
            ]);
            if (examsRes.ok) { const d = await examsRes.json(); setExams(d.data.exams || []); }
            if (coursesRes.ok) { const d = await coursesRes.json(); setCourses(d.data.courses || []); }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);

    const openEditForm = async (exam) => {
        // Need to fetch full exam with questions
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://localhost:5000/api/exams/${exam._id}`, { headers: { 'Authorization': `Bearer ${token}` } });
            if (res.ok) {
                const data = await res.json();
                const fullExam = data.data.exam;
                setEditingExam(fullExam);
                setFormData({
                    title: fullExam.title,
                    courseId: fullExam.courseId?._id || fullExam.courseId || '',
                    duration: fullExam.duration,
                    totalMarks: fullExam.totalMarks,
                    passMarks: fullExam.passMarks,
                    questions: fullExam.questions.map(q => ({
                        questionText: q.questionText,
                        options: [...q.options],
                        correctOption: q.correctOption,
                        marks: q.marks || 1
                    }))
                });
                setShowForm(true);
            }
        } catch (err) { console.error(err); }
    };

    const addQuestion = () => {
        setFormData(prev => ({ ...prev, questions: [...prev.questions, { ...emptyQuestion, options: ['', '', '', ''] }] }));
    };

    const removeQuestion = (idx) => {
        if (formData.questions.length <= 1) return;
        setFormData(prev => ({ ...prev, questions: prev.questions.filter((_, i) => i !== idx) }));
    };

    const updateQuestion = (idx, field, value) => {
        setFormData(prev => {
            const questions = [...prev.questions];
            questions[idx] = { ...questions[idx], [field]: value };
            return { ...prev, questions };
        });
    };

    const updateOption = (qIdx, optIdx, value) => {
        setFormData(prev => {
            const questions = [...prev.questions];
            const options = [...questions[qIdx].options];
            options[optIdx] = value;
            questions[qIdx] = { ...questions[qIdx], options };
            return { ...prev, questions };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const isEdit = !!editingExam;
        const url = isEdit ? `http://localhost:5000/api/exams/${editingExam._id}` : 'http://localhost:5000/api/exams/create';
        const method = isEdit ? 'PUT' : 'POST';

        // Auto-calc total marks
        const totalMarks = formData.questions.reduce((sum, q) => sum + Number(q.marks), 0);

        try {
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ ...formData, totalMarks })
            });
            if (res.ok) {
                showToast(isEdit ? 'Exam Updated!' : 'Exam Created!', 'success');
                resetForm();
                fetchData();
            } else {
                const err = await res.json();
                showToast(err.message || 'Error saving exam');
            }
        } catch (err) { showToast('Network error'); }
    };

    const handleDelete = async (examId) => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://localhost:5000/api/exams/${examId}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
            if (res.ok) { showToast('Exam deleted.', 'success'); fetchData(); }
            else showToast('Delete failed');
        } catch (err) { showToast('Delete failed'); }
        finally { setConfirmDelete(null); }
    };

    if (!user || (user.role !== 'admin' && user.role !== 'teacher')) {
        return <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-primary)' }}>Access Denied</div>;
    }

    const inputStyle = {
        padding: '0.8rem 1rem', borderRadius: '10px', border: '1px solid var(--border-color)',
        background: 'var(--input-bg)', color: 'var(--input-color)', fontSize: '0.95rem', width: '100%', boxSizing: 'border-box'
    };

    return (
        <div style={{ padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h1>Manage <span style={{ color: 'var(--accent-teal)' }}>Exams</span></h1>
                <button className="btn-primary" onClick={() => { if (showForm) resetForm(); else setShowForm(true); }}>
                    <i className={`ph ph-${showForm ? 'x' : 'plus'}`}></i> {showForm ? 'Cancel' : 'Create Exam'}
                </button>
            </div>

            {showForm && (
                <div className="glass-panel" style={{ marginBottom: '2rem' }}>
                    <h2 style={{ marginBottom: '1.5rem' }}>{editingExam ? 'Edit Exam' : 'New Exam'}</h2>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Exam Title</label>
                                <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. HSC Physics Chapter 1 Quiz" style={inputStyle} />
                            </div>
                            <div>
                                <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Course</label>
                                <select value={formData.courseId} onChange={e => setFormData({...formData, courseId: e.target.value})} required style={{...inputStyle, background: 'var(--select-bg)'}}>
                                    <option value="">Select Course</option>
                                    {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                                </select>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Duration (min)</label>
                                <input type="number" required value={formData.duration} onChange={e => setFormData({...formData, duration: Number(e.target.value)})} style={inputStyle} />
                            </div>
                            <div>
                                <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Pass Marks</label>
                                <input type="number" required value={formData.passMarks} onChange={e => setFormData({...formData, passMarks: Number(e.target.value)})} style={inputStyle} />
                            </div>
                            <div>
                                <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Total Marks (auto)</label>
                                <input type="number" disabled value={formData.questions.reduce((s, q) => s + Number(q.marks), 0)} style={{...inputStyle, opacity: 0.6}} />
                            </div>
                        </div>

                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem', marginTop: '0.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h3 style={{ color: 'var(--accent-teal)' }}>Questions ({formData.questions.length})</h3>
                                <button type="button" onClick={addQuestion} className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                                    <i className="ph ph-plus"></i> Add Question
                                </button>
                            </div>

                            {formData.questions.map((q, qIdx) => (
                                <div key={qIdx} style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem', marginBottom: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                        <strong style={{ color: 'var(--text-secondary)' }}>Q{qIdx + 1}</strong>
                                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                            <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Marks:</label>
                                            <input type="number" min="1" value={q.marks} onChange={e => updateQuestion(qIdx, 'marks', Number(e.target.value))} style={{ ...inputStyle, width: '60px', padding: '0.4rem' }} />
                                            {formData.questions.length > 1 && (
                                                <button type="button" onClick={() => removeQuestion(qIdx)} style={{ background: 'rgba(255,60,60,0.15)', color: '#ff3c3c', border: 'none', padding: '0.4rem 0.6rem', borderRadius: '6px', cursor: 'pointer' }}>
                                                    <i className="ph ph-trash"></i>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <input type="text" placeholder="Enter question text..." value={q.questionText} onChange={e => updateQuestion(qIdx, 'questionText', e.target.value)} required style={{...inputStyle, marginBottom: '1rem'}} />
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                                        {q.options.map((opt, optIdx) => (
                                            <div key={optIdx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                <input
                                                    type="radio"
                                                    name={`correct-${qIdx}`}
                                                    checked={q.correctOption === optIdx}
                                                    onChange={() => updateQuestion(qIdx, 'correctOption', optIdx)}
                                                    style={{ accentColor: 'var(--accent-teal)', width: '18px', height: '18px', cursor: 'pointer' }}
                                                    title="Mark as correct answer"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                                                    value={opt}
                                                    onChange={e => updateOption(qIdx, optIdx, e.target.value)}
                                                    required
                                                    style={{...inputStyle, borderColor: q.correctOption === optIdx ? 'var(--accent-teal)' : undefined}}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                        <i className="ph ph-check-circle" style={{ color: 'var(--accent-teal)' }}></i> Select the radio button next to the correct answer
                                    </p>
                                </div>
                            ))}
                        </div>

                        <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start', padding: '0.8rem 2.5rem' }}>
                            <i className={`ph ph-${editingExam ? 'pencil-simple' : 'floppy-disk'}`}></i> {editingExam ? 'Update Exam' : 'Save Exam'}
                        </button>
                    </form>
                </div>
            )}

            <div className="glass-panel">
                <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>All Exams</h2>
                {loading ? <p style={{ color: 'var(--text-secondary)' }}>Loading...</p> : exams.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No exams yet. Create one above.</p>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {exams.map(exam => (
                            <div key={exam._id} style={{ padding: '1.5rem', background: 'var(--input-bg)', border: '1px solid var(--border-color)', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                                <div>
                                    <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{exam.title}</h3>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                        Duration: {exam.duration} min | Total: {exam.totalMarks} marks | Pass: {exam.passMarks} marks
                                    </p>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button onClick={() => openEditForm(exam)} style={{ background: 'rgba(55, 114, 255, 0.15)', color: '#3772ff', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer' }}>
                                        <i className="ph ph-pencil-simple"></i> Edit
                                    </button>
                                    <button onClick={() => setConfirmDelete(exam._id)} style={{ background: 'rgba(255, 60, 60, 0.15)', color: '#ff3c3c', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer' }}>
                                        <i className="ph ph-trash"></i> Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {confirmDelete && (
                <ConfirmModal
                    message="This will permanently delete the exam and all its results."
                    onConfirm={() => handleDelete(confirmDelete)}
                    onCancel={() => setConfirmDelete(null)}
                />
            )}

            <Toast message={toast.message} type={toast.type} onClose={clearToast} />
        </div>
    );
}
