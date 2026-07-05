import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Toast from '../components/Toast';

export default function AdminClasses() {
    const { user } = useContext(AuthContext);
    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [classes, setClasses] = useState([]);
    const [loadingCourses, setLoadingCourses] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ title: '', driveUrl: '', description: '' });
    const [submitting, setSubmitting] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [toast, setToast] = useState({ message: '', type: 'error' });

    const showToast = (msg, type = 'error') => setToast({ message: msg, type });
    const clearToast = () => setToast({ message: '', type: 'error' });

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/courses');
                if (res.ok) {
                    const data = await res.json();
                    setCourses(data.data.courses || []);
                }
            } catch (err) { console.error(err); }
            finally { setLoadingCourses(false); }
        };
        fetchCourses();
    }, []);

    const loadCourseClasses = async (courseId) => {
        try {
            const res = await fetch(`http://localhost:5000/api/courses/${courseId}`);
            if (res.ok) {
                const data = await res.json();
                setClasses(data.data.course?.videos || []);
            }
        } catch (err) { console.error(err); }
    };

    const handleCourseSelect = async (courseId) => {
        const course = courses.find(c => c._id === courseId);
        setSelectedCourse(course || null);
        setClasses([]);
        if (courseId) await loadCourseClasses(courseId);
        setShowForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedCourse) { showToast('Please select a course first'); return; }
        if (!formData.title.trim() || !formData.driveUrl.trim()) {
            showToast('Title and Google Drive link are required', 'warning'); return;
        }
        if (!formData.driveUrl.includes('drive.google.com') && !formData.driveUrl.includes('docs.google.com')) {
            showToast('Please enter a valid Google Drive link', 'warning'); return;
        }

        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/courses/${selectedCourse._id}/classes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                const data = await res.json();
                setClasses(data.data.videos || []);
                showToast('Class uploaded successfully!', 'success');
                setFormData({ title: '', driveUrl: '', description: '' });
                setShowForm(false);
            } else {
                const err = await res.json();
                showToast(err.message || 'Upload failed');
            }
        } catch (err) { showToast('Network error'); }
        finally { setSubmitting(false); }
    };

    const handleDelete = async (classId) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/courses/${selectedCourse._id}/classes/${classId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setClasses(data.data.videos || []);
                showToast('Class removed', 'success');
            } else {
                showToast('Delete failed');
            }
        } catch (err) { showToast('Delete failed'); }
        finally { setConfirmDelete(null); }
    };

    if (!user || !['admin', 'teacher', 'moderator'].includes(user.role)) {
        return <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-primary)' }}>Access Denied</div>;
    }

    const inputStyle = {
        padding: '0.9rem 1rem', borderRadius: '10px', border: '1px solid var(--border-color)',
        background: 'var(--input-bg)', color: 'var(--input-color)',
        fontSize: '0.95rem', width: '100%', boxSizing: 'border-box'
    };

    return (
        <div style={{ padding: '4rem 2rem', maxWidth: '1000px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h1>Manage <span style={{ color: 'var(--accent-teal)' }}>Classes</span></h1>
                {selectedCourse && (
                    <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
                        <i className={`ph ph-${showForm ? 'x' : 'plus'}`}></i>
                        {showForm ? 'Cancel' : 'Add Class'}
                    </button>
                )}
            </div>

            {/* Course selector */}
            <div className="glass-panel" style={{ marginBottom: '2rem' }}>
                <h2 style={{ marginBottom: '1rem' }}>
                    <i className="ph ph-graduation-cap" style={{ color: 'var(--accent-teal)', marginRight: '0.5rem' }}></i>
                    Select Course
                </h2>
                {loadingCourses ? (
                    <p style={{ color: 'var(--text-secondary)' }}>Loading courses...</p>
                ) : (
                    <select
                        onChange={e => handleCourseSelect(e.target.value)}
                        defaultValue=""
                        style={{ ...inputStyle }}
                    >
                        <option value="">— Choose a course to manage its classes —</option>
                        {courses.map(c => (
                            <option key={c._id} value={c._id}>{c.title} ({c.classType})</option>
                        ))}
                    </select>
                )}
            </div>

            {/* Upload form */}
            {showForm && selectedCourse && (
                <div className="glass-panel" style={{ marginBottom: '2rem' }}>
                    <h2 style={{ marginBottom: '0.5rem' }}>
                        <i className="ph ph-video" style={{ color: 'var(--accent-teal)' }}></i> New Class
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                        Upload a Google Drive video link for <strong style={{ color: 'var(--text-primary)' }}>{selectedCourse.title}</strong>.
                        Students will be able to stream but not download the video.
                    </p>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        <div>
                            <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>
                                Class Title <span style={{ color: '#ff3c3c' }}>*</span>
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Lecture 1: Introduction to Circuit Analysis"
                                required
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                style={inputStyle}
                            />
                        </div>

                        <div>
                            <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>
                                Google Drive Video Link <span style={{ color: '#ff3c3c' }}>*</span>
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type="url"
                                    placeholder="https://drive.google.com/file/d/YOUR_FILE_ID/view"
                                    required
                                    value={formData.driveUrl}
                                    onChange={e => setFormData({ ...formData, driveUrl: e.target.value })}
                                    style={{ ...inputStyle, paddingLeft: '2.5rem', fontFamily: 'monospace', fontSize: '0.85rem' }}
                                />
                                <i className="ph ph-link" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}></i>
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', marginTop: '0.4rem' }}>
                                <i className="ph ph-info" style={{ color: 'var(--accent-teal)' }}></i> Tip: Share the file publicly in Google Drive, then paste the link here.
                            </p>
                        </div>

                        <div>
                            <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>
                                Description / Duration (optional)
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. 45 min — covers KVL and KCL"
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                style={inputStyle}
                            />
                        </div>

                        <button type="submit" disabled={submitting} className="btn-primary" style={{ alignSelf: 'flex-start', padding: '0.8rem 2.5rem' }}>
                            {submitting
                                ? <><i className="ph ph-spinner"></i> Uploading...</>
                                : <><i className="ph ph-upload"></i> Add Class</>}
                        </button>
                    </form>
                </div>
            )}

            {/* Confirm delete */}
            {confirmDelete && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9998
                }}>
                    <div className="glass-panel" style={{ maxWidth: '400px', width: '90%', textAlign: 'center' }}>
                        <i className="ph-fill ph-trash" style={{ fontSize: '2.5rem', color: '#ff4d4d', marginBottom: '1rem', display: 'block' }}></i>
                        <h3 style={{ marginBottom: '0.5rem' }}>Remove this class?</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>This cannot be undone.</p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                            <button onClick={() => setConfirmDelete(null)} style={{
                                padding: '0.7rem 1.5rem', borderRadius: '20px', border: '1px solid var(--border-color)',
                                background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer'
                            }}>Cancel</button>
                            <button onClick={() => handleDelete(confirmDelete)} className="btn-primary" style={{ background: '#ff4d4d' }}>
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Class list */}
            {selectedCourse && (
                <div className="glass-panel">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <h2>
                            <i className="ph ph-playlist" style={{ color: 'var(--accent-teal)', marginRight: '0.5rem' }}></i>
                            {selectedCourse.title}
                        </h2>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                            {classes.length} class(es)
                        </span>
                    </div>

                    {classes.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem' }}>
                            <i className="ph ph-video-slash" style={{ fontSize: '3.5rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '1rem' }}></i>
                            <p style={{ color: 'var(--text-secondary)' }}>No classes uploaded yet for this course.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                            {classes.map((cls, idx) => (
                                <div key={cls._id || idx} style={{
                                    display: 'flex', alignItems: 'center', gap: '1rem',
                                    padding: '1.2rem 1.5rem',
                                    background: 'var(--input-bg)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '12px',
                                    flexWrap: 'wrap'
                                }}>
                                    <div style={{
                                        width: '36px', height: '36px', borderRadius: '8px',
                                        background: 'rgba(0, 224, 176, 0.1)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        flexShrink: 0, fontWeight: 'bold', color: 'var(--accent-teal)', fontSize: '0.9rem'
                                    }}>
                                        {idx + 1}
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.2rem', fontSize: '0.95rem' }}>{cls.title}</h3>
                                        {cls.duration && <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{cls.duration}</p>}
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <a
                                            href={cls.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                background: 'rgba(55,114,255,0.15)', color: 'var(--icon-blue)', border: 'none',
                                                padding: '0.5rem 1rem', borderRadius: '6px', textDecoration: 'none', fontSize: '0.82rem'
                                            }}
                                        >
                                            <i className="ph ph-arrow-square-out"></i> Preview
                                        </a>
                                        <button
                                            onClick={() => setConfirmDelete(cls._id)}
                                            style={{
                                                background: 'rgba(255,60,60,0.12)', color: '#ff3c3c', border: 'none',
                                                padding: '0.5rem 0.8rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem'
                                            }}
                                        >
                                            <i className="ph ph-trash"></i>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <Toast message={toast.message} type={toast.type} onClose={clearToast} />
        </div>
    );
}
