import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Toast from '../components/Toast';

export default function AdminNotes() {
    const { user } = useContext(AuthContext);
    const [notes, setNotes] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ title: '', fileUrl: '', content: '', courseId: '', isGlobal: false });
    const [submitting, setSubmitting] = useState(false);
    const [toast, setToast] = useState({ message: '', type: 'error' });
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [filterCourse, setFilterCourse] = useState('all');

    const showToast = (message, type = 'error') => setToast({ message, type });
    const clearToast = () => setToast({ message: '', type: 'error' });

    const fetchCourses = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/courses');
            if (res.ok) {
                const data = await res.json();
                setCourses(data.data.courses || []);
            }
        } catch (err) { console.error(err); }
    };

    const fetchNotes = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/notes', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setNotes(data.data.notes || []);
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => {
        fetchCourses();
        fetchNotes();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title.trim() || !formData.fileUrl.trim()) {
            showToast('Title and Google Drive link are required!', 'warning');
            return;
        }
        if (!formData.isGlobal && !formData.courseId) {
            showToast('Please select a course OR toggle "Global Note"!', 'warning');
            return;
        }
        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const payload = {
                title: formData.title,
                fileUrl: formData.fileUrl,
                content: formData.content,
                isGlobal: formData.isGlobal,
                courseId: formData.isGlobal ? null : formData.courseId
            };
            const res = await fetch('http://localhost:5000/api/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                showToast('Note uploaded successfully!', 'success');
                setFormData({ title: '', fileUrl: '', content: '', courseId: '', isGlobal: false });
                setShowForm(false);
                fetchNotes();
            } else {
                const err = await res.json();
                showToast(err.message || 'Upload failed');
            }
        } catch (err) { showToast('Network error'); }
        finally { setSubmitting(false); }
    };

    const handleDelete = async (noteId) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/notes/${noteId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                showToast('Note deleted.', 'success');
                fetchNotes();
            } else {
                showToast('Delete failed');
            }
        } catch (err) { showToast('Delete failed'); }
        finally { setConfirmDelete(null); }
    };

    if (!user || !['admin', 'teacher'].includes(user.role)) {
        return <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-primary)' }}>Access Denied</div>;
    }

    const inputStyle = {
        padding: '0.9rem 1rem', borderRadius: '10px', border: '1px solid var(--border-color)',
        background: 'var(--input-bg)', color: 'var(--input-color)', fontSize: '0.95rem', width: '100%', boxSizing: 'border-box'
    };

    const filteredNotes = filterCourse === 'all'
        ? notes
        : filterCourse === 'global'
            ? notes.filter(n => n.isGlobal)
            : notes.filter(n => (n.courseId?._id || n.courseId) === filterCourse);

    return (
        <div style={{ padding: '4rem 2rem', maxWidth: '900px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h1>Upload <span style={{ color: 'var(--accent-teal)' }}>Notes</span></h1>
                <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
                    <i className={`ph ph-${showForm ? 'x' : 'plus'}`}></i> {showForm ? 'Cancel' : 'Upload Note'}
                </button>
            </div>

            {showForm && (
                <div className="glass-panel" style={{ marginBottom: '2rem' }}>
                    <h2 style={{ marginBottom: '0.5rem' }}><i className="ph ph-file-text" style={{ color: 'var(--accent-teal)' }}></i> New Note Details</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                        Upload course-specific notes (students must be enrolled) or global notes (accessible to everyone).
                    </p>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        {/* Global toggle */}
                        <div style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '1rem 1.2rem', borderRadius: '10px',
                            background: formData.isGlobal ? 'rgba(0,224,176,0.08)' : 'var(--input-bg)',
                            border: `1px solid ${formData.isGlobal ? 'var(--accent-teal)' : 'var(--border-color)'}`,
                            transition: 'all 0.2s'
                        }}>
                            <div>
                                <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.2rem' }}>
                                    <i className="ph ph-globe" style={{ color: formData.isGlobal ? 'var(--accent-teal)' : 'var(--text-secondary)', marginRight: '0.4rem' }}></i>
                                    Global Note (no enrollment required)
                                </p>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Anyone can access this note without being enrolled in any course</p>
                            </div>
                            <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '26px', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={formData.isGlobal}
                                    onChange={e => setFormData({ ...formData, isGlobal: e.target.checked, courseId: e.target.checked ? '' : formData.courseId })}
                                    style={{ opacity: 0, width: 0, height: 0 }}
                                />
                                <span style={{
                                    position: 'absolute', inset: 0, borderRadius: '26px', cursor: 'pointer',
                                    background: formData.isGlobal ? 'var(--accent-teal)' : 'var(--border-color)',
                                    transition: 'background 0.2s'
                                }}>
                                    <span style={{
                                        position: 'absolute', top: '3px', left: formData.isGlobal ? '25px' : '3px',
                                        width: '20px', height: '20px', borderRadius: '50%', background: 'white',
                                        transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
                                    }}></span>
                                </span>
                            </label>
                        </div>

                        {/* Course selector - only shown if not global */}
                        {!formData.isGlobal && (
                            <div>
                                <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>
                                    Course <span style={{ color: '#ff3c3c' }}>*</span>
                                </label>
                                <select value={formData.courseId} onChange={e => setFormData({ ...formData, courseId: e.target.value })} required={!formData.isGlobal} style={{ ...inputStyle }}>
                                    <option value="">— Select a Course —</option>
                                    {courses.map(c => (
                                        <option key={c._id} value={c._id}>{c.title} ({c.classType})</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div>
                            <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>
                                Note Title <span style={{ color: '#ff3c3c' }}>*</span>
                            </label>
                            <input type="text" placeholder="e.g. Circuit & Systems-I: Theorems" required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} style={inputStyle} />
                        </div>

                        <div>
                            <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>
                                Google Drive Link <span style={{ color: '#ff3c3c' }}>*</span>
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input type="url" placeholder="https://drive.google.com/file/d/..." required value={formData.fileUrl} onChange={e => setFormData({ ...formData, fileUrl: e.target.value })} style={{ ...inputStyle, paddingLeft: '2.5rem', fontFamily: 'monospace', fontSize: '0.85rem' }} />
                                <i className="ph ph-link" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}></i>
                            </div>
                        </div>

                        <div>
                            <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Description (optional)</label>
                            <textarea placeholder="Brief description..." value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
                        </div>

                        <button type="submit" disabled={submitting} className="btn-primary" style={{ alignSelf: 'flex-start', padding: '0.8rem 2.5rem' }}>
                            {submitting ? (<><i className="ph ph-spinner"></i> Uploading...</>) : (<><i className="ph ph-upload"></i> Upload Note</>)}
                        </button>
                    </form>
                </div>
            )}

            {/* Confirm delete dialog */}
            {confirmDelete && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9998
                }}>
                    <div className="glass-panel" style={{ maxWidth: '400px', width: '90%', textAlign: 'center' }}>
                        <i className="ph-fill ph-trash" style={{ fontSize: '2.5rem', color: '#ff4d4d', marginBottom: '1rem', display: 'block' }}></i>
                        <h3 style={{ marginBottom: '0.5rem' }}>Delete Note?</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>This action cannot be undone.</p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                            <button onClick={() => setConfirmDelete(null)} style={{ padding: '0.7rem 1.5rem', borderRadius: '20px', border: '1px solid var(--border-color)', background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer' }}>Cancel</button>
                            <button onClick={() => handleDelete(confirmDelete)} className="btn-primary" style={{ background: '#ff4d4d', color: '#fff' }}>Delete</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="glass-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <h2>All Notes</h2>
                    <select value={filterCourse} onChange={e => setFilterCourse(e.target.value)} style={{ padding: '0.5rem 1rem', borderRadius: '8px', background: 'var(--select-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                        <option value="all">All Notes</option>
                        <option value="global">🌐 Global Only</option>
                        {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                    </select>
                </div>

                {loading ? <p style={{ color: 'var(--text-secondary)' }}>Loading...</p> : filteredNotes.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No notes found.</p>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {filteredNotes.map(note => (
                            <div key={note._id} style={{
                                padding: '1.5rem', background: 'var(--input-bg)',
                                border: `1px solid ${note.isGlobal ? 'rgba(0,224,176,0.3)' : 'var(--border-color)'}`,
                                borderRadius: '12px',
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                flexWrap: 'wrap', gap: '1rem'
                            }}>
                                <div>
                                    <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <i className="ph ph-file-pdf" style={{ color: '#ff3c3c' }}></i> {note.title}
                                        {note.isGlobal && (
                                            <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.5rem', borderRadius: '10px', background: 'rgba(0,224,176,0.1)', color: 'var(--accent-teal)', border: '1px solid var(--accent-teal)' }}>GLOBAL</span>
                                        )}
                                    </h3>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                        {note.isGlobal
                                            ? <><i className="ph ph-globe"></i> Global Note &nbsp;•&nbsp;</>
                                            : <><i className="ph ph-graduation-cap"></i> {note.courseId?.title || 'Unknown Course'} &nbsp;•&nbsp;</>
                                        }
                                        By {note.createdBy?.name || 'Unknown'} &nbsp;•&nbsp;
                                        {new Date(note.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <a href={note.fileUrl} target="_blank" rel="noopener noreferrer" style={{
                                        background: 'rgba(55, 114, 255, 0.15)', color: 'var(--icon-blue)', border: 'none',
                                        padding: '0.5rem 1rem', borderRadius: '6px', textDecoration: 'none', fontSize: '0.85rem'
                                    }}>
                                        <i className="ph ph-arrow-square-out"></i> Open
                                    </a>
                                    <button onClick={() => setConfirmDelete(note._id)} style={{
                                        background: 'rgba(255, 60, 60, 0.15)', color: '#ff3c3c', border: 'none',
                                        padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem'
                                    }}>
                                        <i className="ph ph-trash"></i>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <Toast message={toast.message} type={toast.type} onClose={clearToast} />
        </div>
    );
}
