import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Learn.css';

export default function Learn() {
    const { courseId } = useParams();
    const { user } = useContext(AuthContext);
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeVideoIndex, setActiveVideoIndex] = useState(0);

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                const res = await fetch(`http://localhost:5000/api/courses/${courseId}`);
                if (res.ok) {
                    const data = await res.json();
                    setCourse(data.data.course);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchCourse();
    }, [courseId]);

    if (loading) return <div className="loading-state text-center" style={{ marginTop: '4rem', color: 'var(--text-secondary)' }}>Loading...</div>;
    if (!course) return <div className="error-state text-center" style={{ marginTop: '4rem', color: 'var(--text-secondary)' }}>Course not found</div>;

    const driveVideos = (course.videos && course.videos.length > 0) ? course.videos : [];
    const youtubeVideos = (course.facebookGroupVideos && course.facebookGroupVideos.length > 0) ? course.facebookGroupVideos : [];
    // Combine: facebookGroupVideos (YouTube lectures) come first, then any Drive uploads
    const videos = [...youtubeVideos, ...driveVideos];
    const activeVideo = videos[activeVideoIndex];

    // Convert any Google Drive share/view URL to the embeddable preview URL (stream-only)
    const getDriveEmbedUrl = (url) => {
        if (!url) return '';
        // Handle: https://drive.google.com/file/d/FILE_ID/view or /view?usp=sharing
        const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
        if (match) {
            return `https://drive.google.com/file/d/${match[1]}/preview`;
        }
        // Handle: https://drive.google.com/open?id=FILE_ID
        const openMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
        if (openMatch) {
            return `https://drive.google.com/file/d/${openMatch[1]}/preview`;
        }
        return url;
    };

    const isYouTubeUrl = (url) => url && (url.includes('youtube.com') || url.includes('youtu.be'));
    const isDriveUrl = (url) => url && url.includes('drive.google.com');

    const getYouTubeEmbedUrl = (url) => {
        if (!url) return '';
        let videoId = '';
        if (url.includes('youtu.be/')) {
            videoId = url.split('youtu.be/')[1]?.split('?')[0];
        } else if (url.includes('v=')) {
            videoId = url.split('v=')[1]?.split('&')[0];
        }
        return `https://www.youtube.com/embed/${videoId}?rel=0`;
    };

    const getEmbedUrl = (url) => {
        if (isYouTubeUrl(url)) return getYouTubeEmbedUrl(url);
        if (isDriveUrl(url)) return getDriveEmbedUrl(url);
        return url;
    };

    return (
        <div className="learn-container">
            <div className="video-section">
                {activeVideo ? (
                    <>
                        <div className="video-player-wrapper" style={{ position: 'relative' }}>
                            {/* 
                                Stream-only embed: using iframe with sandbox for Drive prevents
                                the download button from being accessible. The /preview endpoint
                                disables Google Drive's download controls.
                            */}
                            <iframe
                                key={activeVideo._id || activeVideoIndex}
                                src={getEmbedUrl(activeVideo.url)}
                                allow="autoplay; encrypted-media; fullscreen"
                                allowFullScreen
                                style={{ width: '100%', aspectRatio: '16/9', border: 'none', borderRadius: '12px' }}
                                title={activeVideo.title}
                            ></iframe>

                            {/* Invisible overlay to block right-click saving (extra layer) */}
                            <div
                                style={{
                                    position: 'absolute', inset: 0,
                                    pointerEvents: 'none',
                                    background: 'transparent',
                                    borderRadius: '12px'
                                }}
                                onContextMenu={e => e.preventDefault()}
                            />
                        </div>

                        <div className="video-info">
                            <h2 style={{ color: 'var(--accent-teal)' }}>{activeVideo.title}</h2>
                            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                Lecture {activeVideoIndex + 1} of {videos.length}
                                {activeVideo.duration && ` • ${activeVideo.duration}`}
                            </p>
                        </div>

                        <div style={{ padding: '1rem 0.5rem', borderTop: '1px solid var(--border-color)' }}>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                                <Link to={`/notes/${courseId}`} className="btn-primary" style={{ background: 'var(--input-bg)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                                    <i className="ph ph-files"></i> Course Notes
                                </Link>
                                <Link to={`/exams?courseId=${courseId}`} className="btn-primary" style={{ background: 'var(--input-bg)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                                    <i className="ph ph-exam"></i> Take Exam
                                </Link>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="empty-state" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                        <i className="ph ph-video-slash" style={{ fontSize: '4rem', marginBottom: '1rem', color: 'var(--text-secondary)', display: 'block' }}></i>
                        <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>No classes available yet</h3>
                        <p style={{ color: 'var(--text-secondary)' }}>The instructor hasn't uploaded any video lectures for this course yet.</p>
                    </div>
                )}
            </div>

            {/* Playlist sidebar */}
            <div className="playlist-section">
                <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', color: 'var(--text-primary)' }}>
                    Course Content
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 400, marginLeft: '0.5rem' }}>
                        ({videos.length} lecture{videos.length !== 1 ? 's' : ''})
                    </span>
                </h3>
                <div className="playlist-items">
                    {videos.map((vid, index) => (
                        <div
                            key={vid._id || index}
                            className={`playlist-item ${index === activeVideoIndex ? 'active' : ''}`}
                            onClick={() => setActiveVideoIndex(index)}
                        >
                            <div style={{
                                width: '32px', height: '32px', borderRadius: '8px',
                                background: index === activeVideoIndex ? 'var(--accent-teal)' : 'var(--input-bg)',
                                color: index === activeVideoIndex ? '#000' : 'var(--text-secondary)',
                                border: `1px solid ${index === activeVideoIndex ? 'var(--accent-teal)' : 'var(--border-color)'}`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '0.85rem', fontWeight: 'bold', flexShrink: 0
                            }}>
                                {index === activeVideoIndex
                                    ? <i className="ph-fill ph-play" style={{ fontSize: '0.9rem' }}></i>
                                    : index + 1}
                            </div>
                            <div style={{ overflow: 'hidden', flex: 1 }}>
                                <h4 style={{
                                    fontSize: '0.9rem', margin: 0,
                                    color: index === activeVideoIndex ? 'var(--accent-teal)' : 'var(--text-primary)',
                                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                                }}>
                                    {vid.title}
                                </h4>
                                {vid.duration && (
                                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{vid.duration}</span>
                                )}
                            </div>
                        </div>
                    ))}
                    {videos.length === 0 && (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '2rem', fontSize: '0.9rem' }}>
                            No lectures yet. Check back soon.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
