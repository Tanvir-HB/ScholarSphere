import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const API = 'http://localhost:5000';

export default function Profile() {
    const { user, login } = useContext(AuthContext);
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [examResults, setExamResults] = useState([]);
    const [loadingResults, setLoadingResults] = useState(false);
    const [formData, setFormData] = useState({
        name: '', phone: '', guardianPhone: '', guardianEmail: '', school: '', college: '', session: '', facebookId: ''
    });
    const [teacherCourses, setTeacherCourses] = useState([]);

    useEffect(() => { fetchProfile(); }, []);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/api/users/profile`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const u = data.data.user;
                setProfileData(u);
                setFormData({
                    name: u.name || '',
                    phone: u.phone || '',
                    guardianPhone: u.guardianPhone || '',
                    guardianEmail: u.guardianEmail || '',
                    school: u.school || '',
                    college: u.college || '',
                    session: u.session || '',
                    facebookId: u.facebookId || ''
                });
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchExamResults = async () => {
        setLoadingResults(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/api/exams/results/me`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setExamResults(data.data?.results || []);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingResults(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'exams' && examResults.length === 0) fetchExamResults();
    }, [activeTab]);

    // Fetch courses the teacher teaches
    const fetchTeacherCourses = async () => {
        try {
            const token = localStorage.getItem('token');
            // Get own full profile with _id
            const meRes = await fetch(`${API}/api/users/profile`, { headers: { 'Authorization': `Bearer ${token}` } });
            if (!meRes.ok) return;
            const meData = await meRes.json();
            const myId = meData.data.user._id?.toString();

            // Fetch all courses with full instructor data
            const coursesRes = await fetch(`${API}/api/courses`, { headers: { 'Authorization': `Bearer ${token}` } });
            if (!coursesRes.ok) return;
            const coursesData = await coursesRes.json();
            const all = coursesData.data?.courses || [];

            // For each course, fetch its full details to get populated instructors
            const mine = [];
            for (const course of all) {
                const detailRes = await fetch(`${API}/api/courses/${course._id}`, { headers: { 'Authorization': `Bearer ${token}` } });
                if (detailRes.ok) {
                    const detailData = await detailRes.json();
                    const c = detailData.data?.course;
                    const isInstructor = c?.instructors?.some(inst => {
                        const instId = (inst._id || inst)?.toString();
                        return instId === myId;
                    });
                    if (isInstructor) mine.push(c);
                }
            }
            setTeacherCourses(mine);
        } catch (err) { console.error('fetchTeacherCourses error:', err); }
    };

    useEffect(() => {
        if (activeTab === 'courses' && (profileData?.role === 'teacher' || profileData?.role === 'admin')) fetchTeacherCourses();
    }, [activeTab, profileData]);

    const handleImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setMessage({ text: 'Please upload an image file.', type: 'error' });
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setMessage({ text: 'Image must be under 5MB.', type: 'error' });
            return;
        }
        setUploadingImage(true);
        try {
            const token = localStorage.getItem('token');
            const fd = new FormData();
            fd.append('image', file);
            const res = await fetch(`${API}/api/users/profile/upload-image`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: fd
            });
            const data = await res.json();
            if (res.ok) {
                setProfileData(prev => ({ ...prev, profileImage: data.data.user.profileImage }));
                setMessage({ text: 'Profile photo updated!', type: 'success' });
                setTimeout(() => setMessage({ text: '', type: '' }), 3000);
            } else {
                setMessage({ text: data.message || 'Upload failed', type: 'error' });
            }
        } catch (err) {
            setMessage({ text: 'Network error during upload', type: 'error' });
        } finally {
            setUploadingImage(false);
        }
    };

    const handleSave = async () => {
        if (!formData.name.trim()) {
            setMessage({ text: 'Name is required.', type: 'error' });
            return;
        }
        setSaving(true);
        setMessage({ text: '', type: '' });
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/api/users/profile`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (res.ok) {
                setProfileData(data.data.user);
                setEditing(false);
                setMessage({ text: 'Profile updated successfully!', type: 'success' });
                setTimeout(() => setMessage({ text: '', type: '' }), 3000);
            } else {
                setMessage({ text: data.message || 'Update failed', type: 'error' });
            }
        } catch (err) {
            setMessage({ text: 'Network error', type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    const inputStyle = {
        padding: '0.9rem 1rem', borderRadius: '10px', border: '1px solid var(--border-color)',
        background: 'var(--input-bg)', color: 'var(--input-color)', fontSize: '0.95rem',
        width: '100%', boxSizing: 'border-box', outline: 'none', transition: 'border-color 0.2s'
    };
    const labelStyle = { color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.4rem' };

    if (!user) return (
        <div style={{ color: 'var(--text-primary)', textAlign: 'center', marginTop: '4rem' }}>
            Please <Link to="/login" style={{ color: 'var(--accent-teal)' }}>login</Link> to view your profile.
        </div>
    );
    if (loading) return <div style={{ color: 'var(--text-primary)', textAlign: 'center', marginTop: '4rem' }}>Loading profile...</div>;
    if (!profileData) return <div style={{ color: 'var(--text-primary)', textAlign: 'center', marginTop: '4rem' }}>Could not load profile.</div>;

    const isTeacher = profileData?.role === 'teacher' || profileData?.role === 'admin';
    const tabs = [
        { id: 'overview', label: 'Overview', icon: 'ph-user' },
        isTeacher
            ? { id: 'courses', label: 'Courses I Teach', icon: 'ph-chalkboard-teacher' }
            : { id: 'courses', label: `Courses (${profileData.purchasedCourses?.length || 0})`, icon: 'ph-graduation-cap' },
        ...(!isTeacher ? [{ id: 'progress', label: 'Progress', icon: 'ph-chart-line-up' }] : []),
        ...(!isTeacher ? [{ id: 'exams', label: 'Exam History', icon: 'ph-trophy' }] : []),
    ];

    const instituteName = profileData.school || profileData.college || profileData.schoolCollege;

    return (
        <div style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
            {/* Toast notification */}
            {message.text && (
                <div style={{
                    position: 'fixed', top: '5rem', right: '1.5rem', zIndex: 9999,
                    background: message.type === 'success' ? 'rgba(0,210,135,0.15)' : 'rgba(255,77,77,0.15)',
                    border: `1px solid ${message.type === 'success' ? '#00d287' : '#ff4d4d'}`,
                    color: message.type === 'success' ? '#00d287' : '#ff4d4d',
                    padding: '1rem 1.5rem', borderRadius: '12px', fontWeight: '600',
                    backdropFilter: 'blur(8px)', maxWidth: '320px', animation: 'slideIn 0.3s ease'
                }}>
                    <i className={`ph ${message.type === 'success' ? 'ph-check-circle' : 'ph-warning-circle'}`} style={{ marginRight: '0.5rem' }}></i>
                    {message.text}
                </div>
            )}

            {/* Profile Header */}
            <div style={{
                background: 'var(--nav-bg)', borderBottom: '1px solid var(--border-color)',
                backdropFilter: 'blur(12px)', padding: '3rem 5% 0'
            }}>
                <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                    {/* Avatar + Info Row */}
                    <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap' }}>
                        {/* Avatar */}
                        <div style={{ position: 'relative', flexShrink: 0 }}>
                            <div style={{
                                width: '120px', height: '120px', borderRadius: '50%',
                                border: '3px solid var(--accent-teal)', overflow: 'hidden',
                                background: 'var(--input-bg)', position: 'relative',
                                boxShadow: '0 0 0 4px rgba(0,224,176,0.15)'
                            }}>
                                {profileData.profileImage ? (
                                    <img src={profileData.profileImage} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <i className="ph-fill ph-user" style={{ fontSize: '3.5rem', color: 'var(--text-secondary)' }}></i>
                                    </div>
                                )}
                                {/* Upload overlay */}
                                <label htmlFor="profile-upload" style={{
                                    position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    cursor: 'pointer', opacity: 0, transition: 'opacity 0.2s', borderRadius: '50%'
                                }} onMouseEnter={e => e.target.style.opacity = 1} onMouseLeave={e => e.target.style.opacity = 0}>
                                    {uploadingImage ? (
                                        <i className="ph ph-spinner" style={{ fontSize: '1.5rem', color: '#fff', animation: 'spin 1s linear infinite' }}></i>
                                    ) : (
                                        <i className="ph ph-camera" style={{ fontSize: '1.5rem', color: '#fff' }}></i>
                                    )}
                                </label>
                                <input id="profile-upload" type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                            </div>
                            {/* Role badge */}
                            <div style={{
                                position: 'absolute', bottom: '4px', right: '4px',
                                background: 'var(--accent-teal)', color: '#000',
                                fontSize: '0.65rem', fontWeight: '800', padding: '2px 8px',
                                borderRadius: '20px', border: '2px solid var(--card-bg)',
                                textTransform: 'uppercase', letterSpacing: '0.5px'
                            }}>
                                {profileData.role}
                            </div>
                        </div>

                        {/* Name / Email / Institute */}
                        <div style={{ flex: 1 }}>
                            <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.3rem' }}>
                                {profileData.name}
                            </h1>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                <i className="ph ph-envelope" style={{ marginRight: '0.3rem' }}></i>{profileData.email}
                            </p>
                            {instituteName && (
                                <p style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                                    background: 'rgba(0,224,176,0.1)', color: 'var(--accent-teal)',
                                    padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.82rem', fontWeight: '700',
                                    border: '1px solid rgba(0,224,176,0.3)'
                                }}>
                                    <i className="ph ph-buildings"></i> {instituteName}
                                </p>
                            )}
                            {profileData.session && (
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '0.4rem' }}>
                                    <i className="ph ph-calendar" style={{ marginRight: '0.3rem' }}></i>Session: {profileData.session}
                                </p>
                            )}
                        </div>

                        {/* Edit button */}
                        {!editing && (
                            <button onClick={() => setEditing(true)} className="btn-primary" style={{ padding: '0.7rem 1.8rem', alignSelf: 'flex-start' }}>
                                <i className="ph ph-pencil-simple"></i> Edit Profile
                            </button>
                        )}
                    </div>

                    {/* Tabs */}
                    <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto' }}>
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => { setActiveTab(tab.id); setEditing(false); }}
                                style={{
                                    padding: '0.8rem 1.5rem', background: 'transparent', border: 'none',
                                    borderBottom: activeTab === tab.id ? '2px solid var(--accent-teal)' : '2px solid transparent',
                                    color: activeTab === tab.id ? 'var(--accent-teal)' : 'var(--text-secondary)',
                                    cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem',
                                    display: 'flex', alignItems: 'center', gap: '0.4rem',
                                    whiteSpace: 'nowrap', transition: 'all 0.2s'
                                }}
                            >
                                <i className={`ph ${tab.icon}`}></i> {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ maxWidth: '1000px', margin: '2rem auto', padding: '0 5%' }}>

                {/* OVERVIEW TAB */}
                {activeTab === 'overview' && (
                    <div>
                        {editing ? (
                            <div className="glass-panel">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                    <h2 style={{ fontSize: '1.3rem' }}>Edit Profile Details</h2>
                                    <button onClick={() => setEditing(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '1.2rem' }}>
                                        <i className="ph ph-x"></i>
                                    </button>
                                </div>

                                {/* Basic Info */}
                                <h3 style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                                    <i className="ph ph-user"></i> Basic Information
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                                    <div>
                                        <label style={labelStyle}>Full Name *</label>
                                        <input style={inputStyle} type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Phone Number</label>
                                        <input style={inputStyle} type="text" placeholder="01XXXXXXXXX" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Facebook ID / Link</label>
                                        <input style={inputStyle} type="text" placeholder="fb.com/username" value={formData.facebookId} onChange={e => setFormData({ ...formData, facebookId: e.target.value })} />
                                    </div>
                                </div>

                                {/* Guardian */}
                                <h3 style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                                    <i className="ph ph-phone"></i> Guardian Contact
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                                    <div>
                                        <label style={labelStyle}>Guardian Phone</label>
                                        <input style={inputStyle} type="text" placeholder="+880..." value={formData.guardianPhone} onChange={e => setFormData({ ...formData, guardianPhone: e.target.value })} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Guardian Email</label>
                                        <input style={inputStyle} type="email" placeholder="guardian@email.com" value={formData.guardianEmail} onChange={e => setFormData({ ...formData, guardianEmail: e.target.value })} />
                                    </div>
                                </div>

                                {/* Academic */}
                                <h3 style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                                    <i className="ph ph-graduation-cap"></i> Academic Information
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                                    <div>
                                        <label style={labelStyle}>Academic Session</label>
                                        <input style={inputStyle} type="text" placeholder="e.g. 2025-26" value={formData.session} onChange={e => setFormData({ ...formData, session: e.target.value })} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>School (Institute Name)</label>
                                        <input style={inputStyle} type="text" placeholder="Your school name" value={formData.school} onChange={e => setFormData({ ...formData, school: e.target.value })} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>College (Institute Name)</label>
                                        <input style={inputStyle} type="text" placeholder="Your college name" value={formData.college} onChange={e => setFormData({ ...formData, college: e.target.value })} />
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                                    <button onClick={handleSave} disabled={saving} className="btn-primary" style={{ padding: '0.9rem 2.5rem' }}>
                                        {saving ? 'Saving...' : <><i className="ph ph-floppy-disk"></i> Save Changes</>}
                                    </button>
                                    <button onClick={() => setEditing(false)} style={{ padding: '0.9rem 2rem', background: 'transparent', border: '1px solid var(--border-color)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                                {/* Left — Personal + Academic */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                    <div className="glass-panel">
                                        <h3 style={{ marginBottom: '1.2rem', color: 'var(--text-primary)' }}>
                                            <i className="ph ph-user" style={{ marginRight: '0.5rem', color: 'var(--accent-teal)' }}></i>
                                            Personal & Contact
                                        </h3>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                            {[
                                                { icon: 'ph-user', label: 'Full Name', value: profileData.name },
                                                { icon: 'ph-phone', label: 'Phone', value: profileData.phone },
                                                { icon: 'ph-device-mobile', label: 'Guardian Phone', value: profileData.guardianPhone },
                                                { icon: 'ph-envelope', label: 'Guardian Email', value: profileData.guardianEmail },
                                                { icon: 'ph-facebook-logo', label: 'Facebook', value: profileData.facebookId },
                                            ].map(item => (
                                                <div key={item.label} style={{
                                                    padding: '1rem', background: 'var(--input-bg)', borderRadius: '10px',
                                                    border: '1px solid var(--border-color)'
                                                }}>
                                                    <p style={{ fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                                                        <i className={`ph ${item.icon}`} style={{ marginRight: '0.3rem' }}></i>{item.label}
                                                    </p>
                                                    <p style={{ color: item.value ? 'var(--text-primary)' : 'var(--text-secondary)', fontStyle: item.value ? 'normal' : 'italic', fontWeight: '600', fontSize: '0.9rem' }}>
                                                        {item.value || 'Not provided'}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="glass-panel">
                                        <h3 style={{ marginBottom: '1.2rem', color: 'var(--text-primary)' }}>
                                            <i className="ph ph-graduation-cap" style={{ marginRight: '0.5rem', color: 'var(--accent-teal)' }}></i>
                                            Academic Information
                                        </h3>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                            {[
                                                { icon: 'ph-calendar', label: 'Session', value: profileData.session },
                                                { icon: 'ph-buildings', label: 'School', value: profileData.school },
                                                { icon: 'ph-buildings', label: 'College', value: profileData.college },
                                            ].map(item => (
                                                <div key={item.label} style={{
                                                    padding: '1rem', background: 'var(--input-bg)', borderRadius: '10px',
                                                    border: '1px solid var(--border-color)'
                                                }}>
                                                    <p style={{ fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                                                        <i className={`ph ${item.icon}`} style={{ marginRight: '0.3rem' }}></i>{item.label}
                                                    </p>
                                                    <p style={{ color: item.value ? 'var(--text-primary)' : 'var(--text-secondary)', fontStyle: item.value ? 'normal' : 'italic', fontWeight: '600', fontSize: '0.9rem' }}>
                                                        {item.value || 'Not provided'}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Right — System Info */}
                                <div className="glass-panel" style={{ alignSelf: 'start', position: 'sticky', top: '6rem' }}>
                                    <h3 style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.8rem', marginBottom: '1.2rem' }}>
                                        System Data
                                    </h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        <div>
                                            <p style={{ fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Email</p>
                                            <p style={{ color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: '600', wordBreak: 'break-all' }}>{profileData.email}</p>
                                        </div>
                                        <div>
                                            <p style={{ fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Account Role</p>
                                            <span style={{ display: 'inline-block', padding: '0.3rem 0.8rem', background: 'rgba(0,224,176,0.1)', color: 'var(--accent-teal)', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '800', border: '1px solid rgba(0,224,176,0.3)' }}>
                                                {profileData.role.toUpperCase()}
                                            </span>
                                        </div>
                                        <div>
                                            <p style={{ fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                                                {isTeacher ? 'Courses Teaching' : 'Enrolled Courses'}
                                            </p>
                                            <p style={{ color: 'var(--text-primary)', fontSize: '1.4rem', fontWeight: '800' }}>
                                                {isTeacher ? teacherCourses.length : (profileData.purchasedCourses?.length || 0)}
                                            </p>
                                        </div>
                                        <div>
                                            <p style={{ fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Member Since</p>
                                            <p style={{ color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: '600' }}>
                                                {new Date(profileData.createdAt).toLocaleDateString('en-BD', { day: 'numeric', month: 'long', year: 'numeric' })}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* COURSES TAB */}
                {activeTab === 'courses' && (
                    <div>
                        {isTeacher ? (
                            // Teacher view — show courses they teach
                            teacherCourses.length > 0 ? (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                                    {teacherCourses.map(course => (
                                        <div key={course._id} className="glass-panel" style={{ padding: '1.2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                            {course.thumbnail && (
                                                <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '10px' }} />
                                            )}
                                            <div>
                                                <span style={{ padding: '0.2rem 0.6rem', background: 'rgba(0,224,176,0.1)', color: 'var(--accent-teal)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700' }}>
                                                    {course.classType}
                                                </span>
                                                <h3 style={{ marginTop: '0.5rem', color: 'var(--text-primary)', fontSize: '1rem', fontWeight: '700' }}>{course.title}</h3>
                                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '0.2rem' }}>
                                                    <i className="ph ph-users" style={{ marginRight: '0.3rem' }}></i>
                                                    {course.studentsEnrolled || 0} students enrolled
                                                </p>
                                            </div>
                                            <Link to={`/qna`} className="btn-primary" style={{ padding: '0.5rem', fontSize: '0.82rem', textAlign: 'center' }}>
                                                <i className="ph ph-chat-dots"></i> Answer Q&A
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem' }}>
                                    <i className="ph ph-chalkboard-teacher" style={{ fontSize: '3rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '1rem' }}></i>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>You haven't been assigned to any courses yet.</p>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Ask an admin to assign you as an instructor on a course.</p>
                                </div>
                            )
                        ) : (
                            // Student view — enrolled courses
                            profileData.purchasedCourses?.length > 0 ? (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                                    {profileData.purchasedCourses.map(course => (
                                        <div key={course._id} className="glass-panel" style={{ padding: '1.2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                            {course.thumbnail && (
                                                <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '10px' }} />
                                            )}
                                            <div>
                                                <span style={{ padding: '0.2rem 0.6rem', background: 'rgba(0,224,176,0.1)', color: 'var(--accent-teal)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700' }}>
                                                    {course.classType}
                                                </span>
                                                <h3 style={{ marginTop: '0.5rem', color: 'var(--text-primary)', fontSize: '1rem', fontWeight: '700' }}>{course.title}</h3>
                                                <p style={{ color: 'var(--accent-teal)', fontWeight: '800', marginTop: '0.3rem' }}>
                                                    ৳{course.discountedPrice || course.price}
                                                </p>
                                            </div>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                                <Link to={`/course/${course._id}/learn`} className="btn-primary" style={{ padding: '0.5rem', fontSize: '0.78rem', textAlign: 'center' }}>
                                                    <i className="ph ph-play-circle"></i> Lectures
                                                </Link>
                                                <Link to={`/qna`} className="btn-primary" style={{ padding: '0.5rem', fontSize: '0.78rem', textAlign: 'center', background: 'rgba(0,210,135,0.1)', color: '#00d287', border: '1px solid rgba(0,210,135,0.3)' }}>
                                                    <i className="ph ph-chat-dots"></i> Q&A
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem' }}>
                                    <i className="ph ph-books" style={{ fontSize: '3rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '1rem' }}></i>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>You haven't enrolled in any courses yet.</p>
                                    <Link to="/courses" className="btn-primary">Browse Courses</Link>
                                </div>
                            )
                        )}
                    </div>
                )}

                {/* PROGRESS TAB */}
                {activeTab === 'progress' && profileData._id && (
                    <div>
                        <div className="glass-panel" style={{ textAlign: 'center', padding: '2rem' }}>
                            <i className="ph ph-chart-line-up" style={{ fontSize: '3rem', color: 'var(--accent-teal)', display: 'block', marginBottom: '1rem' }}></i>
                            <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Your Performance Dashboard</h3>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                                View detailed charts, graphs, and analytics of your exam performance.
                                <br />This is also the page your guardian can view.
                            </p>
                            <Link
                                to={`/progress/${profileData._id}`}
                                className="btn-primary"
                                style={{ padding: '0.9rem 2.5rem', fontSize: '1rem' }}
                            >
                                <i className="ph ph-chart-bar"></i> Open Progress Dashboard
                            </Link>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', marginTop: '1rem' }}>
                                <i className="ph ph-link"></i> Guardian Link: <code style={{ background: 'var(--input-bg)', padding: '0.2rem 0.5rem', borderRadius: '6px', fontSize: '0.75rem', color: 'var(--accent-teal)' }}>
                                    {window.location.origin}/progress/{profileData._id}
                                </code>
                            </p>
                        </div>
                    </div>
                )}

                {/* EXAM HISTORY TAB */}
                {activeTab === 'exams' && (
                    <div>
                        {loadingResults ? (
                            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
                                <i className="ph ph-spinner" style={{ fontSize: '2rem', display: 'block', marginBottom: '1rem' }}></i>
                                Loading exam results...
                            </div>
                        ) : examResults.length > 0 ? (
                            <div className="glass-panel">
                                <h3 style={{ marginBottom: '1.5rem' }}>Exam History</h3>
                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-primary)' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                                                {['Exam', 'Score', 'Total', '%', 'Pass/Fail', 'Date'].map(h => (
                                                    <th key={h} style={{ padding: '0.8rem 1rem', color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {examResults.map(result => {
                                                const pct = result.totalMarks > 0 ? Math.round((result.score / result.totalMarks) * 100) : 0;
                                                const passed = pct >= 50;
                                                return (
                                                    <tr key={result._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                        <td style={{ padding: '0.8rem 1rem', fontWeight: '600' }}>{result.examId?.title || 'Exam'}</td>
                                                        <td style={{ padding: '0.8rem 1rem' }}>{result.score}</td>
                                                        <td style={{ padding: '0.8rem 1rem' }}>{result.totalMarks}</td>
                                                        <td style={{ padding: '0.8rem 1rem', color: passed ? '#00d287' : '#ff4d4d', fontWeight: '700' }}>{pct}%</td>
                                                        <td style={{ padding: '0.8rem 1rem' }}>
                                                            <span style={{ padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '700', background: passed ? 'rgba(0,210,135,0.1)' : 'rgba(255,77,77,0.1)', color: passed ? '#00d287' : '#ff4d4d' }}>
                                                                {passed ? 'Pass' : 'Fail'}
                                                            </span>
                                                        </td>
                                                        <td style={{ padding: '0.8rem 1rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                                            {new Date(result.createdAt).toLocaleDateString()}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem' }}>
                                <i className="ph ph-trophy" style={{ fontSize: '3rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '1rem' }}></i>
                                <p style={{ color: 'var(--text-secondary)' }}>No exam results yet. Take an exam to see your history here.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <style>{`
                @keyframes slideIn {
                    from { opacity: 0; transform: translateX(20px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                #profile-upload + label:hover { opacity: 1 !important; }
            `}</style>
        </div>
    );
}
