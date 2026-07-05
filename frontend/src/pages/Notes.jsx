import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useParams, Link } from 'react-router-dom';
import Toast from '../components/Toast';

export default function Notes() {
    const { courseId } = useParams();
    const { user } = useContext(AuthContext);
    const [notes, setNotes] = useState([]);
    const [globalNotes, setGlobalNotes] = useState([]);
    const [courseName, setCourseName] = useState('');
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState({ message: '', type: 'error' });

    const showToast = (message, type = 'error') => setToast({ message, type });
    const clearToast = () => setToast({ message: '', type: 'error' });

    useEffect(() => {
        if (!user) { setLoading(false); return; }

        const fetchNotes = async () => {
            try {
                const token = localStorage.getItem('token');

                // Always fetch global notes
                const globalRes = await fetch('http://localhost:5000/api/notes/global');
                if (globalRes.ok) {
                    const gData = await globalRes.json();
                    setGlobalNotes(gData.data.notes || []);
                }

                // If courseId is set, also fetch course-specific notes
                if (courseId) {
                    const [notesRes, courseRes] = await Promise.all([
                        fetch(`http://localhost:5000/api/notes/course/${courseId}`, {
                            headers: { 'Authorization': `Bearer ${token}` }
                        }),
                        fetch(`http://localhost:5000/api/courses/${courseId}`)
                    ]);

                    if (notesRes.ok) {
                        const data = await notesRes.json();
                        setNotes(data.data.notes || []);
                    } else if (notesRes.status === 403) {
                        showToast('You must be enrolled in this course to view notes', 'warning');
                    }

                    if (courseRes.ok) {
                        const cData = await courseRes.json();
                        setCourseName(cData.data.course?.title || '');
                    }
                }
            } catch (error) {
                console.error('Failed to fetch notes', error);
                showToast('Failed to load notes');
            } finally {
                setLoading(false);
            }
        };

        fetchNotes();
    }, [user, courseId]);

    if (!user) return (
        <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-primary)' }}>
            Please <Link to="/login" className="btn-primary" style={{ display: 'inline-block', marginTop: '1rem' }}>Login</Link> to access notes.
        </div>
    );


    const NoteCard = ({ note }) => (
        <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '1.5rem', background: 'var(--input-bg)',
            border: '1px solid var(--border-color)', borderRadius: '12px',
            gap: '1rem', flexWrap: 'wrap'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                    width: '48px', height: '48px', borderRadius: '12px',
                    background: 'rgba(255, 60, 60, 0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                    <i className="ph ph-file-pdf" style={{ fontSize: '1.5rem', color: '#ff3c3c' }}></i>
                </div>
                <div>
                    <h3 style={{ marginBottom: '0.2rem', color: 'var(--text-primary)', fontSize: '1rem' }}>{note.title}</h3>
                    {note.content && <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>{note.content}</p>}
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0' }}>
                        Uploaded: {new Date(note.createdAt).toLocaleDateString()}
                    </p>
                </div>
            </div>
            <a href={note.fileUrl} target="_blank" rel="noopener noreferrer"
                className="btn-primary" style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
                <i className="ph ph-arrow-square-out"></i> Open in Drive
            </a>
        </div>
    );

    return (
        <div style={{ padding: '4rem 2rem', maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                <Link to="/dashboard" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>
                    <i className="ph ph-arrow-left"></i> Dashboard
                </Link>
                <span style={{ color: 'var(--border-color)' }}>/</span>
                <h1 style={{ margin: 0 }}>
                    <span style={{ color: 'var(--accent-teal)' }}>Notes</span>
                    {courseName && <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 400 }}> — {courseName}</span>}
                </h1>
            </div>

            {loading ? (
                <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    <i className="ph ph-spinner" style={{ fontSize: '2rem', display: 'block', marginBottom: '1rem' }}></i>
                    Loading notes...
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* Course-specific notes — only shown if courseId is in URL */}
                    {courseId && (
                        <div className="glass-panel">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                                <h2><i className="ph ph-graduation-cap" style={{ color: 'var(--accent-teal)', marginRight: '0.5rem' }}></i>Course Materials</h2>
                                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{notes.length} note(s)</span>
                            </div>
                            {notes.length > 0 ? (
                                <div style={{ display: 'grid', gap: '1rem' }}>
                                    {notes.map(note => <NoteCard key={note._id} note={note} />)}
                                </div>
                            ) : (
                                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
                                    No materials uploaded for this course yet.
                                </p>
                            )}
                        </div>
                    )}

                    {/* Global notes — always visible */}
                    <div className="glass-panel">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                            <h2><i className="ph ph-globe" style={{ color: 'var(--accent-teal)', marginRight: '0.5rem' }}></i>Global Resources</h2>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Free for everyone</span>
                        </div>
                        {globalNotes.length > 0 ? (
                            <div style={{ display: 'grid', gap: '1rem' }}>
                                {globalNotes.map(note => <NoteCard key={note._id} note={note} />)}
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
                                No global resources available yet.
                            </p>
                        )}
                    </div>

                    {!courseId && (
                        <div style={{ textAlign: 'center' }}>
                            <Link to="/dashboard" className="btn-primary">View Your Courses</Link>
                        </div>
                    )}
                </div>
            )}

            <Toast message={toast.message} type={toast.type} onClose={clearToast} />
        </div>
    );
}
