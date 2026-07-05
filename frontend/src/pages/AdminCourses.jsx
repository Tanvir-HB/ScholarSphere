import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Toast from '../components/Toast';

const API = 'http://localhost:5000';

function ConfirmModal({ message, onConfirm, onCancel }) {
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9998 }}>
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

export default function AdminCourses() {
    const { user } = useContext(AuthContext);
    const [courses, setCourses] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);
    const [toast, setToast] = useState({ message: '', type: 'error' });
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterClass, setFilterClass] = useState('All');
    const [formData, setFormData] = useState({
        title: '', classType: 'HSC', price: '', discountedPrice: '', overview: '',
        demoVideo: '', facebookGroupLink: '', selectedTeachers: []
    });
    const [thumbnail, setThumbnail] = useState(null);
    const [thumbnailPreview, setThumbnailPreview] = useState('');

    const showToast = (message, type = 'error') => setToast({ message, type });
    const clearToast = () => setToast({ message: '', type: 'error' });

    const resetForm = () => {
        setFormData({ title: '', classType: 'HSC', price: '', discountedPrice: '', overview: '', demoVideo: '', facebookGroupLink: '', selectedTeachers: [] });
        setThumbnail(null);
        setThumbnailPreview('');
        setEditingCourse(null);
        setShowForm(false);
    };

    const fetchTeachers = async () => {
        try {
            const res = await fetch(`${API}/api/users/teacher`);
            if (res.ok) {
                const data = await res.json();
                setTeachers(data.data.teachers || []);
            }
        } catch (error) {
            console.error('Failed to fetch teachers', error);
        }
    };

    const fetchCourses = async () => {
        try {
            const res = await fetch(`${API}/api/courses`);
            if (res.ok) {
                const data = await res.json();
                setCourses(data.data.courses || []);
            }
        } catch (error) {
            console.error("Failed to fetch courses", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
        fetchTeachers();
    }, []);

    const openEditForm = (course) => {
        setEditingCourse(course);
        setFormData({
            title: course.title || '',
            classType: course.classType || 'HSC',
            price: course.price || '',
            discountedPrice: course.discountedPrice || '',
            overview: course.overview || course.description || '',
            demoVideo: course.demoVideo || '',
            facebookGroupLink: course.facebookGroupLink || '',
            selectedTeachers: course.instructors?.map(i => i._id || i) || []
        });
        setThumbnailPreview(course.thumbnail || '');
        setShowForm(true);
    };

    const toggleTeacher = (teacherId) => {
        setFormData(prev => ({
            ...prev,
            selectedTeachers: prev.selectedTeachers.includes(teacherId)
                ? prev.selectedTeachers.filter(id => id !== teacherId)
                : [...prev.selectedTeachers, teacherId]
        }));
    };

    const handleThumbnailChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setThumbnail(file);
            setThumbnailPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const isEdit = !!editingCourse;
        const url = isEdit ? `${API}/api/courses/${editingCourse._id}` : `${API}/api/courses`;
        const method = isEdit ? 'PUT' : 'POST';

        try {
            const fd = new FormData();
            fd.append('title', formData.title);
            fd.append('classType', formData.classType);
            fd.append('price', formData.price);
            if (formData.discountedPrice) fd.append('discountedPrice', formData.discountedPrice);
            if (formData.overview) fd.append('overview', formData.overview);
            if (formData.demoVideo) fd.append('demoVideo', formData.demoVideo);
            if (formData.facebookGroupLink) fd.append('facebookGroupLink', formData.facebookGroupLink);
            fd.append('instructors', JSON.stringify(formData.selectedTeachers));
            if (thumbnail) fd.append('thumbnail', thumbnail);

            const res = await fetch(url, {
                method,
                headers: { 'Authorization': `Bearer ${token}` },
                body: fd
            });

            if (res.ok) {
                showToast(isEdit ? 'Course Updated!' : 'Course Created!', 'success');
                resetForm();
                fetchCourses();
            } else {
                const err = await res.json();
                showToast(err.message || 'Error saving course');
            }
        } catch (err) {
            console.error(err);
            showToast('Failed to submit');
        }
    };

    const handleDelete = async (courseId) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/api/courses/${courseId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                showToast('Course Deleted', 'success');
                fetchCourses();
            } else {
                const err = await res.json();
                showToast(err.message || 'Delete failed');
            }
        } catch (err) {
            showToast('Failed to delete');
        } finally {
            setConfirmDelete(null);
        }
    };

    if (!user || user.role !== 'admin') {
        return <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-primary)' }}>Access Denied. Admin role required.</div>;
    }

    const inputStyle = {
        padding: '0.9rem 1rem', borderRadius: '10px', border: '1px solid var(--border-color)',
        background: 'var(--input-bg)', color: 'var(--input-color)', fontSize: '0.95rem', width: '100%', boxSizing: 'border-box'
    };
    const labelStyle = { color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: '600' };

    const filteredCourses = courses.filter(course => {
        const matchSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchFilter = filterClass === 'All' || course.classType === filterClass;
        return matchSearch && matchFilter;
    });

    return (
        <div style={{ padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1>Manage <span style={{ color: 'var(--accent-teal)' }}>Courses</span></h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Total: {courses.length} courses</p>
                </div>
                {user.role === 'admin' && (
                    <button className="btn-primary" onClick={() => { if (showForm) resetForm(); else setShowForm(true); }}>
                        <i className={`ph ph-${showForm ? 'x' : 'plus'}`}></i> {showForm ? 'Cancel' : 'Add New Course'}
                    </button>
                )}
            </div>

            {/* Create/Edit Form */}
            {showForm && (
                <div className="glass-panel" style={{ marginBottom: '2rem' }}>
                    <h2 style={{ marginBottom: '1.5rem' }}>{editingCourse ? 'Edit Course' : 'Create New Course'}</h2>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        <div>
                            <label style={labelStyle}>Course Title *</label>
                            <input type="text" placeholder="e.g. HSC Physics 2027" required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} style={inputStyle} />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={labelStyle}>Class Type *</label>
                                <select value={formData.classType} onChange={e => setFormData({ ...formData, classType: e.target.value })} style={{ ...inputStyle, background: 'var(--select-bg)' }}>
                                    <option value="HSC">HSC</option>
                                    <option value="SSC">SSC</option>
                                    <option value="ADMISSION">ADMISSION</option>
                                </select>
                            </div>
                            <div>
                                <label style={labelStyle}>Price (৳) *</label>
                                <input type="number" placeholder="5000" required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} style={inputStyle} />
                            </div>
                            <div>
                                <label style={labelStyle}>Discounted Price (৳)</label>
                                <input type="number" placeholder="3500" value={formData.discountedPrice} onChange={e => setFormData({ ...formData, discountedPrice: e.target.value })} style={inputStyle} />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={labelStyle}>Demo Video URL</label>
                                <input type="url" placeholder="https://youtube.com/..." value={formData.demoVideo} onChange={e => setFormData({ ...formData, demoVideo: e.target.value })} style={inputStyle} />
                            </div>
                            <div>
                                <label style={labelStyle}>Facebook Group Link</label>
                                <input type="url" placeholder="https://facebook.com/groups/..." value={formData.facebookGroupLink} onChange={e => setFormData({ ...formData, facebookGroupLink: e.target.value })} style={inputStyle} />
                            </div>
                        </div>

                        <div>
                            <label style={labelStyle}>Overview / Description</label>
                            <textarea placeholder="Course description..." value={formData.overview} onChange={e => setFormData({ ...formData, overview: e.target.value })} rows="4" style={{ ...inputStyle, resize: 'vertical' }} />
                        </div>

                        {/* Thumbnail Upload */}
                        <div>
                            <label style={labelStyle}>Course Thumbnail {!editingCourse && '*'}</label>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                {thumbnailPreview && (
                                    <img src={thumbnailPreview} alt="Preview" style={{ width: '120px', height: '80px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                                )}
                                <div style={{ flex: 1 }}>
                                    <input type="file" accept="image/*" onChange={handleThumbnailChange} style={{ ...inputStyle, padding: '0.6rem' }} />
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', marginTop: '0.3rem' }}>Uploads to Cloudinary. Max 10MB. JPG, PNG, WebP.</p>
                                </div>
                            </div>
                        </div>

                        {/* Teacher Multi-Select — Admin Only */}
                        {user.role === 'admin' && (
                        <div>
                            <label style={labelStyle}>
                                <i className="ph ph-chalkboard-teacher" style={{ marginRight: '0.3rem' }}></i>
                                Assign Instructors ({formData.selectedTeachers.length} selected)
                            </label>
                            {teachers.length === 0 ? (
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No teachers found. Promote a user to teacher role first.</p>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.7rem', padding: '1rem', background: 'var(--input-bg)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                                    {teachers.map(teacher => {
                                        const selected = formData.selectedTeachers.includes(teacher._id);
                                        return (
                                            <div
                                                key={teacher._id}
                                                onClick={() => toggleTeacher(teacher._id)}
                                                style={{
                                                    display: 'flex', alignItems: 'center', gap: '0.7rem',
                                                    padding: '0.7rem', borderRadius: '10px', cursor: 'pointer',
                                                    border: `1px solid ${selected ? 'var(--accent-teal)' : 'var(--border-color)'}`,
                                                    background: selected ? 'rgba(0,224,176,0.08)' : 'transparent',
                                                    transition: 'all 0.2s'
                                                }}
                                            >
                                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0, border: `2px solid ${selected ? 'var(--accent-teal)' : 'var(--border-color)'}` }}>
                                                    {teacher.profileImage ? (
                                                        <img src={teacher.profileImage} alt={teacher.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    ) : (
                                                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--input-bg)' }}>
                                                            <i className="ph-fill ph-user" style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}></i>
                                                        </div>
                                                    )}
                                                </div>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <p style={{ fontWeight: '700', fontSize: '0.85rem', color: selected ? 'var(--accent-teal)' : 'var(--text-primary)', truncate: true, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{teacher.name}</p>
                                                </div>
                                                {selected && <i className="ph-fill ph-check-circle" style={{ color: 'var(--accent-teal)', flexShrink: 0 }}></i>}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                        )}

                        <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start', padding: '0.8rem 2.5rem' }}>
                            <i className={`ph ph-${editingCourse ? 'pencil-simple' : 'floppy-disk'}`}></i> {editingCourse ? 'Update Course' : 'Save Course'}
                        </button>
                    </form>
                </div>
            )}

            {/* Confirm Delete Modal */}
            {confirmDelete && (
                <ConfirmModal
                    message="This will permanently delete the course."
                    onConfirm={() => handleDelete(confirmDelete)}
                    onCancel={() => setConfirmDelete(null)}
                />
            )}

            {/* Search + Filter */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: '1', minWidth: '200px' }}>
                    <i className="ph ph-magnifying-glass" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}></i>
                    <input
                        type="text"
                        placeholder="Search by title..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        style={{ ...inputStyle, paddingLeft: '2.5rem' }}
                    />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {['All', 'SSC', 'HSC', 'ADMISSION'].map(type => (
                        <button
                            key={type}
                            onClick={() => setFilterClass(type)}
                            style={{
                                padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                                background: filterClass === type ? 'var(--accent-teal)' : 'transparent',
                                color: filterClass === type ? '#000' : 'var(--text-secondary)',
                                cursor: 'pointer', fontWeight: '700', fontSize: '0.8rem', transition: 'all 0.2s'
                            }}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </div>

            {/* Courses Table */}
            <div className="glass-panel">
                {loading ? (
                    <p style={{ color: 'var(--text-secondary)' }}>Loading courses...</p>
                ) : filteredCourses.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '3rem' }}>No courses found.</p>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-primary)', minWidth: '800px' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                                    {['Thumbnail', 'Title', 'Level', 'Instructors', 'Students', 'Price (৳)', 'Actions'].map(h => (
                                        <th key={h} style={{ padding: '1rem', fontSize: '0.78rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.5px' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCourses.map(course => (
                                    <tr key={course._id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'var(--input-bg)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <td style={{ padding: '1rem' }}>
                                            {course.thumbnail ? (
                                                <img src={course.thumbnail} alt={course.title} style={{ width: '60px', height: '40px', objectFit: 'cover', borderRadius: '6px' }} />
                                            ) : (
                                                <div style={{ width: '60px', height: '40px', borderRadius: '6px', background: 'var(--input-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <i className="ph ph-image" style={{ color: 'var(--text-secondary)' }}></i>
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>{course.title}</p>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{ padding: '0.2rem 0.6rem', borderRadius: '6px', background: 'rgba(0, 224, 176, 0.1)', color: 'var(--accent-teal)', fontSize: '0.8rem', fontWeight: '700' }}>{course.classType}</span>
                                        </td>
                                        <td style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            {course.instructors?.length || 0} instructor{(course.instructors?.length || 0) !== 1 ? 's' : ''}
                                        </td>
                                        <td style={{ padding: '1rem' }}>{course.studentsEnrolled || 0}</td>
                                        <td style={{ padding: '1rem' }}>
                                            {course.discountedPrice ? (
                                                <>
                                                    <del style={{ color: 'var(--text-secondary)', marginRight: '0.5rem', fontSize: '0.85rem' }}>৳{course.price}</del>
                                                    <span style={{ color: 'var(--accent-teal)', fontWeight: '700' }}>৳{course.discountedPrice}</span>
                                                </>
                                            ) : (
                                                <span style={{ fontWeight: '700' }}>৳{course.price}</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button onClick={() => openEditForm(course)} style={{ background: 'rgba(55, 114, 255, 0.15)', color: 'var(--icon-blue)', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' }}>
                                                    <i className="ph ph-pencil-simple"></i> Edit
                                                </button>
                                                {user.role === 'admin' && (
                                                    <button onClick={() => setConfirmDelete(course._id)} style={{ background: 'rgba(255, 60, 60, 0.15)', color: '#ff3c3c', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' }}>
                                                        <i className="ph ph-trash"></i> Delete
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <Toast message={toast.message} type={toast.type} onClose={clearToast} />
        </div>
    );
}
