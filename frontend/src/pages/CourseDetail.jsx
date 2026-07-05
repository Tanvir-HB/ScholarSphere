import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { resolveCourseThumbnail } from '../utils/courseThumbnails';
import Toast from '../components/Toast';

export default function CourseDetail() {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [enrolling, setEnrolling] = useState(false);
    const [toast, setToast] = useState({ message: '', type: 'error' });
    const [openFaqIdx, setOpenFaqIdx] = useState(null);
    const [showVideoModal, setShowVideoModal] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [couponData, setCouponData] = useState(null); // { discountPercentage }
    const [couponLoading, setCouponLoading] = useState(false);
    const navigate = useNavigate();

    const showToast = (message, type = 'error') => setToast({ message, type });
    const clearToast = () => setToast({ message: '', type: 'error' });

    const validateCoupon = async () => {
        if (!couponCode.trim()) return;
        setCouponLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/coupons/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ code: couponCode.trim().toUpperCase(), courseId: id })
            });
            const data = await res.json();
            if (res.ok) {
                setCouponData(data.data.coupon);
                showToast(`Coupon applied! ${data.data.coupon.discountPercentage}% off`, 'success');
            } else {
                setCouponData(null);
                showToast(data.message || 'Invalid coupon');
            }
        } catch (err) {
            showToast('Could not validate coupon');
        } finally {
            setCouponLoading(false);
        }
    };

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                const token = localStorage.getItem('token');
                const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
                const res = await fetch(`http://localhost:5000/api/courses/${id}`, { headers });
                if (res.ok) {
                    const data = await res.json();
                    setCourse(data.data.course);
                }
            } catch (error) {
                console.error("Failed to fetch course", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCourse();
    }, [id]);

    const handleEnroll = async () => {
        if (!user) {
            showToast('Please login to enroll');
            setTimeout(() => navigate('/login'), 1500);
            return;
        }

        setEnrolling(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/transactions/initiate', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    courseId: course._id,
                    couponCode: couponData ? couponCode.trim().toUpperCase() : undefined,
                    phone: user.phone || '01000000000',
                    facebookId: user.facebookId || 'N/A',
                    schoolCollege: user.schoolCollege || user.school || user.college || 'N/A',
                    session: user.session || 'N/A'
                })
            });

            const data = await res.json();
            if (res.ok && data.success) {
                window.location.href = data.data.paymentUrl;
            } else {
                showToast(data.message || 'Enrollment failed');
            }
        } catch (err) {
            console.error('Enrollment error:', err);
            showToast('Error processing enrollment. Please try again.');
        } finally {
            setEnrolling(false);
        }
    };

    const getEmbedUrl = (url) => {
        if (!url) return null;
        if (url.includes('youtube.com/watch?v=')) {
            const videoId = url.split('v=')[1]?.split('&')[0];
            return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
        }
        if (url.includes('youtu.be/')) {
            const videoId = url.split('youtu.be/')[1]?.split('?')[0];
            return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
        }
        return url;
    };

    if (loading) return <div style={{ color: 'var(--text-primary)', textAlign: 'center', marginTop: '4rem' }}>Loading course details...</div>;
    if (!course) return <div style={{ color: 'var(--text-primary)', textAlign: 'center', marginTop: '4rem' }}>Course not found</div>;

    const isEnrolled = user?.purchasedCourses?.some(c => c === course._id || c?._id === course._id || c.toString?.() === course._id);
    const hasDiscount = course.discountedPrice && course.discountedPrice < course.price;
    const discountPct = hasDiscount ? Math.round(((course.price - course.discountedPrice) / course.price) * 100) : 0;
    const lectureCount = (course.facebookGroupVideos?.length || 0) + (course.videos?.length || 0);

    return (
        <div style={{ padding: '3rem 2rem', maxWidth: '1100px', margin: '0 auto' }}>
            {/* Video Modal */}
            {showVideoModal && course.demoVideo && (
                <div
                    onClick={() => setShowVideoModal(false)}
                    style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
                >
                    <div onClick={e => e.stopPropagation()} style={{ position: 'relative', width: '100%', maxWidth: '900px', aspectRatio: '16/9', borderRadius: '12px', overflow: 'hidden' }}>
                        <button
                            onClick={() => setShowVideoModal(false)}
                            style={{ position: 'absolute', top: '0.8rem', right: '0.8rem', zIndex: 10, background: 'rgba(0,0,0,0.5)', border: 'none', color: '#fff', borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer', fontSize: '1.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                            <i className="ph ph-x"></i>
                        </button>
                        <iframe
                            src={getEmbedUrl(course.demoVideo)}
                            style={{ width: '100%', height: '100%', border: 'none' }}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        ></iframe>
                    </div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'start' }}>
                {/* LEFT COLUMN */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Title + Badges */}
                    <div>
                        <div style={{ display: 'flex', gap: '0.7rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                            <span style={{ padding: '0.3rem 0.8rem', background: 'rgba(0,224,176,0.1)', color: 'var(--accent-teal)', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', border: '1px solid rgba(0,224,176,0.3)', textTransform: 'uppercase' }}>
                                {course.classType}
                            </span>
                            {hasDiscount && (
                                <span style={{ padding: '0.3rem 0.8rem', background: 'rgba(255,60,60,0.1)', color: '#ff4d4d', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', border: '1px solid rgba(255,60,60,0.2)' }}>
                                    {discountPct}% OFF
                                </span>
                            )}
                        </div>
                        <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--text-primary)', lineHeight: 1.3, marginBottom: '1rem' }}>{course.title}</h1>
                        {course.overview && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '1rem' }}>{course.overview}</p>
                        )}
                        {/* Stats row */}
                        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                <i className="ph ph-users" style={{ marginRight: '0.3rem', color: 'var(--accent-teal)' }}></i>
                                {course.studentsEnrolled?.toLocaleString() || 0} Students
                            </span>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                <i className="ph ph-video-camera" style={{ marginRight: '0.3rem', color: 'var(--accent-teal)' }}></i>
                                {lectureCount} Lectures
                            </span>
                            {course.instructors?.length > 0 && (
                                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                    <i className="ph ph-chalkboard-teacher" style={{ marginRight: '0.3rem', color: 'var(--accent-teal)' }}></i>
                                    {course.instructors.length} Instructor{course.instructors.length > 1 ? 's' : ''}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Description */}
                    {course.description && (
                        <div>
                            <h2 style={{ fontSize: '1.3rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '1rem' }}>Course Description</h2>
                            <div style={{ color: 'var(--text-secondary)', lineHeight: '1.8' }} dangerouslySetInnerHTML={{ __html: course.description }}></div>
                        </div>
                    )}

                    {/* Instructors Section */}
                    {course.instructors && course.instructors.length > 0 && (
                        <div>
                            <h2 style={{ fontSize: '1.3rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '1.2rem' }}>
                                <i className="ph ph-chalkboard-teacher" style={{ marginRight: '0.5rem', color: 'var(--accent-teal)' }}></i>
                                Course Instructors
                            </h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
                                {course.instructors.map(inst => (
                                    <div key={inst._id || inst} style={{
                                        display: 'flex', gap: '1rem', alignItems: 'center',
                                        padding: '1.2rem', background: 'var(--input-bg)',
                                        borderRadius: '14px', border: '1px solid var(--border-color)',
                                        transition: 'transform 0.2s, box-shadow 0.2s'
                                    }}
                                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                                    >
                                        <div style={{ width: '56px', height: '56px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0, border: '2px solid var(--accent-teal)' }}>
                                            {inst.profileImage ? (
                                                <img src={inst.profileImage} alt={inst.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,224,176,0.15)' }}>
                                                    <i className="ph-fill ph-user" style={{ fontSize: '1.5rem', color: 'var(--accent-teal)' }}></i>
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <p style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '0.95rem' }}>{inst.name || 'Instructor'}</p>
                                            <p style={{ color: 'var(--accent-teal)', fontSize: '0.8rem', fontWeight: '600', textTransform: 'capitalize' }}>
                                                {inst.role || 'Instructor'}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* FAQ Section */}
                    {course.faq && course.faq.length > 0 && (
                        <div>
                            <h2 style={{ fontSize: '1.3rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '1.2rem' }}>
                                <i className="ph ph-question" style={{ marginRight: '0.5rem', color: 'var(--accent-teal)' }}></i>
                                Frequently Asked Questions
                            </h2>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                                {course.faq.map((item, idx) => (
                                    <div key={idx} style={{ border: '1px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden' }}>
                                        <button
                                            onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)}
                                            style={{
                                                width: '100%', padding: '1rem 1.2rem', background: openFaqIdx === idx ? 'var(--input-bg)' : 'transparent',
                                                border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem',
                                                color: 'var(--text-primary)', fontWeight: '600', textAlign: 'left', fontSize: '0.95rem'
                                            }}
                                        >
                                            <span>{item.question}</span>
                                            <i className={`ph ph-caret-${openFaqIdx === idx ? 'up' : 'down'}`} style={{ flexShrink: 0, color: 'var(--accent-teal)', fontSize: '1rem' }}></i>
                                        </button>
                                        {openFaqIdx === idx && (
                                            <div style={{ padding: '1rem 1.2rem', background: 'var(--input-bg)', borderTop: '1px solid var(--border-color)', color: 'var(--text-secondary)', lineHeight: '1.7', fontSize: '0.9rem' }}>
                                                {item.answer}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* RIGHT COLUMN — Sticky Sidebar */}
                <div style={{ position: 'sticky', top: '6rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
                        {/* Thumbnail / Demo Video */}
                        <div
                            style={{ position: 'relative', aspectRatio: '16/9', background: '#0a0a0a', cursor: course.demoVideo ? 'pointer' : 'default', overflow: 'hidden' }}
                            onClick={() => course.demoVideo && setShowVideoModal(true)}
                        >
                            {resolveCourseThumbnail(course) && (
                                <img src={resolveCourseThumbnail(course)} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: course.demoVideo ? 0.85 : 1 }} />
                            )}
                            {course.demoVideo && (
                                <>
                                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <div style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', borderRadius: '50%', width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid rgba(255,255,255,0.4)' }}>
                                            <i className="ph-fill ph-play" style={{ fontSize: '1.8rem', color: '#fff', marginLeft: '3px' }}></i>
                                        </div>
                                    </div>
                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.6)', padding: '0.5rem', textAlign: 'center' }}>
                                        <p style={{ color: '#fff', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Watch Preview</p>
                                    </div>
                                </>
                            )}
                        </div>

                        <div style={{ padding: '1.5rem' }}>
                            {/* Price */}
                            {isEnrolled ? (
                                <div style={{ background: 'rgba(0,210,135,0.1)', color: '#00d287', padding: '1rem', borderRadius: '10px', textAlign: 'center', fontWeight: '700', border: '1px solid rgba(0,210,135,0.3)', marginBottom: '1rem' }}>
                                    <i className="ph ph-check-circle" style={{ marginRight: '0.4rem' }}></i> You own this course
                                </div>
                            ) : (() => {
                                const basePrice = course.discountedPrice || course.price;
                                const finalPrice = couponData
                                    ? Math.round(basePrice * (1 - couponData.discountPercentage / 100))
                                    : basePrice;
                                return (
                                    <div style={{ marginBottom: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.7rem', flexWrap: 'wrap' }}>
                                            <span style={{ fontSize: '2.2rem', fontWeight: '900', color: couponData ? 'var(--accent-teal)' : 'var(--text-primary)' }}>
                                                ৳{finalPrice.toLocaleString()}
                                            </span>
                                            {(hasDiscount || couponData) && (
                                                <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', textDecoration: 'line-through' }}>
                                                    ৳{course.price.toLocaleString()}
                                                </span>
                                            )}
                                            {couponData && (
                                                <span style={{ padding: '0.2rem 0.6rem', background: 'rgba(0,224,176,0.1)', color: 'var(--accent-teal)', borderRadius: '6px', fontSize: '0.78rem', fontWeight: '800', border: '1px solid rgba(0,224,176,0.3)' }}>
                                                    -{couponData.discountPercentage}%
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* Coupon Redemption */}
                            {!isEnrolled && (
                                <div style={{ marginBottom: '1rem', padding: '1rem', background: 'var(--input-bg)', borderRadius: '10px', border: `1px solid ${couponData ? 'rgba(0,224,176,0.4)' : 'var(--border-color)'}` }}>
                                    <p style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                        <i className="ph ph-tag"></i> Redeem Coupon Code
                                    </p>
                                    {couponData ? (
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <span style={{ color: 'var(--accent-teal)', fontWeight: '700', fontSize: '0.9rem' }}>
                                                <i className="ph ph-check-circle" style={{ marginRight: '0.3rem' }}></i>
                                                <strong>{couponCode.toUpperCase()}</strong> applied!
                                            </span>
                                            <button
                                                onClick={() => { setCouponData(null); setCouponCode(''); }}
                                                style={{ background: 'none', border: 'none', color: '#ff4d4d', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '700' }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ) : (
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <input
                                                type="text"
                                                placeholder="কুপন কোড লিখুন"
                                                value={couponCode}
                                                onChange={e => setCouponCode(e.target.value.toUpperCase())}
                                                onKeyDown={e => e.key === 'Enter' && validateCoupon()}
                                                style={{ flex: 1, padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--card-bg)', color: 'var(--text-primary)', fontSize: '0.85rem', outline: 'none', fontWeight: '700', letterSpacing: '1px' }}
                                            />
                                            <button
                                                onClick={validateCoupon}
                                                disabled={couponLoading || !couponCode.trim()}
                                                style={{ padding: '0.6rem 1rem', borderRadius: '8px', background: 'var(--accent-teal)', color: '#000', border: 'none', cursor: 'pointer', fontWeight: '800', fontSize: '0.8rem', opacity: couponLoading || !couponCode.trim() ? 0.6 : 1 }}
                                            >
                                                {couponLoading ? '...' : 'Apply'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* CTA Button */}
                            {isEnrolled ? (
                                <Link to={`/course/${course._id}/learn`} className="btn-primary" style={{ display: 'block', textAlign: 'center', padding: '1rem', fontSize: '1rem' }}>
                                    <i className="ph ph-play-circle"></i> Continue Learning
                                </Link>
                            ) : (
                                <button className="btn-primary" onClick={handleEnroll} disabled={enrolling} style={{ width: '100%', padding: '1rem', fontSize: '1rem' }}>
                                    {enrolling ? 'Processing...' : 'Enroll Now'}
                                </button>
                            )}

                            {/* What's included */}
                            <div style={{ marginTop: '1.2rem', paddingTop: '1.2rem', borderTop: '1px solid var(--border-color)' }}>
                                <p style={{ fontWeight: '700', fontSize: '0.85rem', color: 'var(--text-primary)', marginBottom: '0.8rem' }}>This course includes:</p>
                                <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <li style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <i className="ph ph-video-camera" style={{ color: 'var(--accent-teal)' }}></i> {lectureCount} Lectures
                                    </li>
                                    {course.examsNumber > 0 && (
                                        <li style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <i className="ph ph-exam" style={{ color: 'var(--accent-teal)' }}></i> {course.examsNumber} Exams
                                        </li>
                                    )}
                                    {course.facebookGroupLink && (
                                        <li style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <i className="ph ph-facebook-logo" style={{ color: 'var(--accent-teal)' }}></i>
                                            <a href={course.facebookGroupLink} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-teal)', textDecoration: 'none' }}>Facebook Study Group</a>
                                        </li>
                                    )}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Toast message={toast.message} type={toast.type} onClose={clearToast} />

            <style>{`
                @media (max-width: 768px) {
                    .course-detail-grid { grid-template-columns: 1fr !important; }
                }
            `}</style>
        </div>
    );
}
