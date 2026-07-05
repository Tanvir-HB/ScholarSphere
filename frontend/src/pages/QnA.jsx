import { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import Toast from '../components/Toast';

const API = 'http://localhost:5000';

const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
};

export default function QnA() {
    const { user } = useContext(AuthContext);
    const [enrollments, setEnrollments] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState('');
    const [questions, setQuestions] = useState([]);
    const [loadingQ, setLoadingQ] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [toast, setToast] = useState({ message: '', type: 'error' });
    const [expandedQ, setExpandedQ] = useState(null);
    const [answerText, setAnswerText] = useState({});
    const [submittingAnswer, setSubmittingAnswer] = useState(null);
    const fileRef = useRef();
    const [imagePreviews, setImagePreviews] = useState([]);
    const [imageFiles, setImageFiles] = useState([]);

    const [form, setForm] = useState({ topic: '', description: '' });

    const showToast = (msg, type = 'error') => setToast({ message: msg, type });
    const clearToast = () => setToast({ message: '', type: 'error' });

    const isPrivileged = user && ['admin', 'teacher', 'moderator'].includes(user.role);

    // Fetch enrollments for course selector
    useEffect(() => {
        if (!user) return;
        const fetchEnrollments = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API}/api/enrollments/my-enrollments`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setEnrollments(data.data.enrollments || []);
                    // Auto-select first course
                    if (data.data.enrollments?.length > 0 && !selectedCourse) {
                        setSelectedCourse(data.data.enrollments[0].course?._id);
                    }
                }
            } catch (error) {
                console.error('Failed to fetch enrollments', error);
            }
        };

        if (isPrivileged) {
            // Admin/teacher: fetch all courses
            const fetchCourses = async () => {
                try {
                    const res = await fetch(`${API}/api/courses`);
                    if (res.ok) {
                        const data = await res.json();
                        const courses = data.data.courses || [];
                        setEnrollments(courses.map(c => ({ course: c })));
                        if (courses.length > 0 && !selectedCourse) {
                            setSelectedCourse(courses[0]._id);
                        }
                    }
                } catch (e) { console.error(e); }
            };
            fetchCourses();
        } else {
            fetchEnrollments();
        }
    }, [user]);

    // Fetch questions when course changes
    useEffect(() => {
        if (!selectedCourse) return;
        const fetchQuestions = async () => {
            setLoadingQ(true);
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API}/api/questions/${selectedCourse}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setQuestions(data.data.questions || []);
                }
            } catch (error) {
                console.error('Failed to fetch questions', error);
            } finally {
                setLoadingQ(false);
            }
        };
        fetchQuestions();
    }, [selectedCourse]);

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files).slice(0, 3);
        setImageFiles(files);
        setImagePreviews(files.map(f => URL.createObjectURL(f)));
    };

    const removeImage = (idx) => {
        const newFiles = imageFiles.filter((_, i) => i !== idx);
        const newPreviews = imagePreviews.filter((_, i) => i !== idx);
        setImageFiles(newFiles);
        setImagePreviews(newPreviews);
    };

    const handleSubmitQuestion = async (e) => {
        e.preventDefault();
        if (!selectedCourse) { showToast('Please select a course'); return; }
        if (!form.topic.trim()) { showToast('Please enter a topic'); return; }
        if (!form.description.trim()) { showToast('Please describe your problem'); return; }

        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const fd = new FormData();
            fd.append('courseId', selectedCourse);
            fd.append('topic', form.topic.trim());
            fd.append('description', form.description.trim());
            imageFiles.forEach(f => fd.append('images', f));

            const res = await fetch(`${API}/api/questions`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: fd
            });
            const data = await res.json();
            if (res.ok) {
                showToast('Question posted!', 'success');
                setForm({ topic: '', description: '' });
                setImageFiles([]);
                setImagePreviews([]);
                // Prepend new question
                setQuestions(prev => [data.data.question, ...prev]);
            } else {
                showToast(data.message || 'Failed to post question');
            }
        } catch (err) {
            showToast('Network error');
        } finally {
            setSubmitting(false);
        }
    };

    const handleAnswer = async (questionId) => {
        const text = answerText[questionId]?.trim();
        if (!text) { showToast('Answer cannot be empty'); return; }

        setSubmittingAnswer(questionId);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/api/questions/${questionId}/answer`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ text })
            });
            const data = await res.json();
            if (res.ok) {
                setQuestions(prev => prev.map(q => q._id === questionId ? data.data.question : q));
                setAnswerText(prev => ({ ...prev, [questionId]: '' }));
                showToast('Answer posted!', 'success');
            } else {
                showToast(data.message || 'Failed to post answer');
            }
        } catch (err) {
            showToast('Network error');
        } finally {
            setSubmittingAnswer(null);
        }
    };

    const handleResolve = async (questionId) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/api/questions/${questionId}/resolve`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setQuestions(prev => prev.map(q => q._id === questionId ? { ...q, isResolved: true } : q));
                showToast('Marked as resolved', 'success');
            }
        } catch (err) {
            showToast('Network error');
        }
    };

    const handleDeleteQ = async (questionId) => {
        if (!window.confirm('Delete this question?')) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/api/questions/${questionId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setQuestions(prev => prev.filter(q => q._id !== questionId));
                showToast('Question deleted', 'success');
            }
        } catch (err) {
            showToast('Network error');
        }
    };

    if (!user) return (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-primary)' }}>
            Please <Link to="/login" style={{ color: 'var(--accent-teal)' }}>login</Link> to use Q&A.
        </div>
    );

    const inputStyle = {
        padding: '0.9rem 1rem', borderRadius: '10px', border: '1px solid var(--border-color)',
        background: 'var(--input-bg)', color: 'var(--input-color)', fontSize: '0.95rem', width: '100%', boxSizing: 'border-box', outline: 'none'
    };

    return (
        <div style={{ padding: '3rem 2rem', maxWidth: '900px', margin: '0 auto' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ marginBottom: '0.5rem' }}>
                    Course <span style={{ color: 'var(--accent-teal)' }}>Q&A</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    {isPrivileged ? 'Answer student questions across your courses.' : 'Ask questions about your enrolled courses. Our instructors will help you out!'}
                </p>
            </div>

            {/* Course Selector */}
            <div style={{ marginBottom: '2rem' }}>
                <label style={{ color: 'var(--text-secondary)', fontWeight: '600', display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem' }}>Select Course</label>
                <select
                    value={selectedCourse}
                    onChange={e => setSelectedCourse(e.target.value)}
                    style={{ ...inputStyle, maxWidth: '400px', background: 'var(--select-bg)' }}
                >
                    <option value="">-- Choose a course --</option>
                    {enrollments.map(enr => {
                        const c = enr.course;
                        return c ? <option key={c._id} value={c._id}>{c.title}</option> : null;
                    })}
                </select>
            </div>

            {/* Ask Question Form (students only) */}
            {!isPrivileged && selectedCourse && (
                <div className="glass-panel" style={{ marginBottom: '2rem' }}>
                    <h3 style={{ marginBottom: '1.2rem' }}>
                        <i className="ph ph-chat-dots" style={{ marginRight: '0.5rem', color: 'var(--accent-teal)' }}></i>
                        Ask a Question
                    </h3>
                    <form onSubmit={handleSubmitQuestion} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ color: 'var(--text-secondary)', fontWeight: '600', display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem' }}>Topic (short summary) *</label>
                            <input
                                type="text"
                                maxLength={150}
                                placeholder="e.g. Kirchhoff's Voltage Law"
                                value={form.topic}
                                onChange={e => setForm({ ...form, topic: e.target.value })}
                                style={inputStyle}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ color: 'var(--text-secondary)', fontWeight: '600', display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem' }}>Describe your problem *</label>
                            <textarea
                                rows={4}
                                placeholder="Explain your doubt in detail..."
                                value={form.description}
                                onChange={e => setForm({ ...form, description: e.target.value })}
                                style={{ ...inputStyle, resize: 'vertical' }}
                                required
                            />
                        </div>

                        {/* Image upload */}
                        <div>
                            <label style={{ color: 'var(--text-secondary)', fontWeight: '600', display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem' }}>
                                Attach Images (optional, max 3)
                            </label>
                            <input
                                ref={fileRef}
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleImageChange}
                                style={{ display: 'none' }}
                                id="qna-images"
                            />
                            <label
                                htmlFor="qna-images"
                                style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                                    padding: '0.7rem 1.2rem', borderRadius: '10px', cursor: 'pointer',
                                    border: '1px dashed var(--border-color)', color: 'var(--text-secondary)',
                                    fontSize: '0.85rem', fontWeight: '600', transition: 'all 0.2s'
                                }}
                            >
                                <i className="ph ph-image" style={{ fontSize: '1.1rem' }}></i> Upload Images
                            </label>
                            {imagePreviews.length > 0 && (
                                <div style={{ display: 'flex', gap: '0.7rem', marginTop: '0.7rem', flexWrap: 'wrap' }}>
                                    {imagePreviews.map((src, idx) => (
                                        <div key={idx} style={{ position: 'relative' }}>
                                            <img src={src} alt={`preview ${idx}`} style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                                            <button
                                                type="button"
                                                onClick={() => removeImage(idx)}
                                                style={{ position: 'absolute', top: '-6px', right: '-6px', background: '#ff4d4d', border: 'none', color: '#fff', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                            >
                                                <i className="ph ph-x"></i>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <button type="submit" className="btn-primary" disabled={submitting} style={{ alignSelf: 'flex-start', padding: '0.8rem 2rem' }}>
                            {submitting ? 'Posting...' : <><i className="ph ph-paper-plane-tilt"></i> Post Question</>}
                        </button>
                    </form>
                </div>
            )}

            {/* Questions List */}
            {selectedCourse && (
                <div>
                    <h3 style={{ marginBottom: '1.2rem', color: 'var(--text-primary)' }}>
                        <i className="ph ph-list-bullets" style={{ marginRight: '0.5rem', color: 'var(--accent-teal)' }}></i>
                        {questions.length} Question{questions.length !== 1 ? 's' : ''}
                    </h3>

                    {loadingQ ? (
                        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Loading questions...</div>
                    ) : questions.length === 0 ? (
                        <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem' }}>
                            <i className="ph ph-chat-dots" style={{ fontSize: '3rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '1rem' }}></i>
                            <p style={{ color: 'var(--text-secondary)' }}>No questions yet for this course. Be the first to ask!</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {questions.map(q => {
                                const isExpanded = expandedQ === q._id;
                                const isOwner = user._id === q.userId?._id || user._id === q.userId;
                                return (
                                    <div key={q._id} className="glass-panel" style={{ padding: '1.2rem', border: q.isResolved ? '1px solid rgba(0,210,135,0.3)' : '1px solid var(--border-color)' }}>
                                        {/* Question Header */}
                                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: 'var(--input-bg)', border: '2px solid var(--border-color)' }}>
                                                {q.userId?.profileImage ? (
                                                    <img src={q.userId.profileImage} alt={q.userId.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : (
                                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <i className="ph-fill ph-user" style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}></i>
                                                    </div>
                                                )}
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
                                                    <span style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '0.9rem' }}>{q.userId?.name || 'Student'}</span>
                                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{timeAgo(q.createdAt)}</span>
                                                    {q.isResolved && (
                                                        <span style={{ padding: '0.1rem 0.5rem', background: 'rgba(0,210,135,0.1)', color: '#00d287', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700' }}>
                                                            <i className="ph ph-check-circle"></i> Resolved
                                                        </span>
                                                    )}
                                                    <span style={{ padding: '0.1rem 0.5rem', background: 'rgba(0,224,176,0.08)', color: 'var(--accent-teal)', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700' }}>
                                                        <i className="ph ph-chat-circle"></i> {q.answers.length} answer{q.answers.length !== 1 ? 's' : ''}
                                                    </span>
                                                </div>
                                                <p style={{ fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.3rem', fontSize: '1rem' }}>{q.topic}</p>
                                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.6' }}>{q.description}</p>

                                                {/* Images */}
                                                {q.images?.length > 0 && (
                                                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.7rem', flexWrap: 'wrap' }}>
                                                        {q.images.map((img, idx) => (
                                                            <a href={img} target="_blank" rel="noreferrer" key={idx}>
                                                                <img src={img} alt={`attachment ${idx + 1}`} style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)', transition: 'opacity 0.2s' }} />
                                                            </a>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                            {/* Actions */}
                                            <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                                                <button
                                                    onClick={() => setExpandedQ(isExpanded ? null : q._id)}
                                                    style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', padding: '0.4rem 0.8rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' }}
                                                >
                                                    <i className={`ph ph-caret-${isExpanded ? 'up' : 'down'}`}></i> {isExpanded ? 'Collapse' : 'Expand'}
                                                </button>
                                                {(isOwner || isPrivileged) && (
                                                    <button
                                                        onClick={() => handleDeleteQ(q._id)}
                                                        style={{ background: 'rgba(255,60,60,0.1)', border: 'none', color: '#ff4d4d', padding: '0.4rem 0.6rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem' }}
                                                    >
                                                        <i className="ph ph-trash"></i>
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Expanded: answers + reply form */}
                                        {isExpanded && (
                                            <div style={{ marginTop: '1.2rem', paddingTop: '1.2rem', borderTop: '1px solid var(--border-color)' }}>
                                                {/* Answers */}
                                                {q.answers.length > 0 && (
                                                    <div style={{ marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                                                        {q.answers.map((ans, idx) => {
                                                            const isTeacher = ['teacher', 'admin', 'moderator'].includes(ans.userId?.role);
                                                            return (
                                                                <div key={idx} style={{
                                                                    display: 'flex', gap: '0.8rem', padding: '0.8rem',
                                                                    background: isTeacher ? 'rgba(0,224,176,0.05)' : 'var(--input-bg)',
                                                                    borderRadius: '10px',
                                                                    border: isTeacher ? '1px solid rgba(0,224,176,0.2)' : '1px solid var(--border-color)'
                                                                }}>
                                                                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: 'var(--input-bg)', border: `2px solid ${isTeacher ? 'var(--accent-teal)' : 'var(--border-color)'}` }}>
                                                                        {ans.userId?.profileImage ? (
                                                                            <img src={ans.userId.profileImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                                        ) : (
                                                                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                                <i className="ph-fill ph-user" style={{ fontSize: '1rem', color: isTeacher ? 'var(--accent-teal)' : 'var(--text-secondary)' }}></i>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    <div>
                                                                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.3rem' }}>
                                                                            <span style={{ fontWeight: '700', fontSize: '0.85rem', color: isTeacher ? 'var(--accent-teal)' : 'var(--text-primary)' }}>
                                                                                {ans.userId?.name || 'User'}
                                                                            </span>
                                                                            {isTeacher && (
                                                                                <span style={{ padding: '0.1rem 0.4rem', background: 'rgba(0,224,176,0.1)', color: 'var(--accent-teal)', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase' }}>
                                                                                    Instructor
                                                                                </span>
                                                                            )}
                                                                            <span style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>{timeAgo(ans.createdAt)}</span>
                                                                        </div>
                                                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.6' }}>{ans.text}</p>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}

                                                {/* Answer form for instructors/admin */}
                                                {isPrivileged && !q.isResolved && (
                                                    <div style={{ display: 'flex', gap: '0.7rem', alignItems: 'flex-end' }}>
                                                        <textarea
                                                            rows={2}
                                                            placeholder="Write your answer here..."
                                                            value={answerText[q._id] || ''}
                                                            onChange={e => setAnswerText(prev => ({ ...prev, [q._id]: e.target.value }))}
                                                            style={{ flex: 1, padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--input-bg)', color: 'var(--input-color)', resize: 'vertical', outline: 'none', fontSize: '0.9rem' }}
                                                        />
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                                            <button
                                                                onClick={() => handleAnswer(q._id)}
                                                                disabled={submittingAnswer === q._id}
                                                                className="btn-primary"
                                                                style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}
                                                            >
                                                                {submittingAnswer === q._id ? 'Posting...' : <><i className="ph ph-paper-plane-tilt"></i> Answer</>}
                                                            </button>
                                                            {!q.isResolved && (
                                                                <button
                                                                    onClick={() => handleResolve(q._id)}
                                                                    style={{ padding: '0.5rem 0.8rem', fontSize: '0.78rem', background: 'rgba(0,210,135,0.1)', color: '#00d287', border: '1px solid rgba(0,210,135,0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}
                                                                >
                                                                    <i className="ph ph-check-circle"></i> Resolve
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* If no answers yet for student view */}
                                                {!isPrivileged && q.answers.length === 0 && (
                                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontStyle: 'italic' }}>
                                                        <i className="ph ph-clock" style={{ marginRight: '0.3rem' }}></i>
                                                        Waiting for an instructor to answer this question...
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            <Toast message={toast.message} type={toast.type} onClose={clearToast} />
        </div>
    );
}
