import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { resolveCourseThumbnail } from '../../utils/courseThumbnails';
import './HomeComponents.css';

export default function Carousel({ courses }) {
    const [currentIndex, setCurrentIndex] = useState(0);

    // Filter courses or use defaults if empty
    const displayCourses = courses && courses.length > 0 ? courses : [
        { _id: 'fake1', title: 'HSC Chemistry 1st Paper', classType: 'HSC', studentsEnrolled: 7, price: 5000, discountedPrice: 4400, thumbnail: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=1000' },
        { _id: 'fake2', title: 'SSC Higher Math', classType: 'SSC', studentsEnrolled: 12, price: 3000, discountedPrice: 2500, thumbnail: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&q=80&w=1000' }
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % displayCourses.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [displayCourses.length]);

    const handleNext = () => setCurrentIndex((prev) => (prev + 1) % displayCourses.length);
    const handlePrev = () => setCurrentIndex((prev) => (prev - 1 + displayCourses.length) % displayCourses.length);

    const activeCourse = displayCourses[currentIndex];

    if (!activeCourse) return null;

    return (
        <section className="carousel-section">
            <button className="carousel-control prev" onClick={handlePrev}><i className="ph ph-caret-left"></i></button>
            <button className="carousel-control next" onClick={handleNext}><i className="ph ph-caret-right"></i></button>

            <div className="carousel-content">
                <div className="carousel-text-area">
                    <div className="carousel-badges">
                        <span className="badge hsc"><i className="ph ph-check-circle"></i> {activeCourse.classType}</span>
                        <span className="badge lang"><i className="ph ph-translate"></i> BENGALI, ENGLISH</span>
                        {activeCourse.discountedPrice && <span className="badge discount">OFFER</span>}
                    </div>

                    <h1 className="carousel-title">{activeCourse.title}</h1>

                    <div className="carousel-stats">
                        <div className="stat-item student-count">
                            <i className="ph ph-users" style={{ color: 'var(--accent-teal)' }}></i>
                            <div>
                                <strong>{activeCourse.studentsEnrolled || 0}</strong>
                                <span>Students Enrolled</span>
                            </div>
                        </div>
                        <div className="stat-item price-tag">
                            <i className="ph ph-tag" style={{ color: 'var(--accent-teal)' }}></i>
                            <div>
                                {activeCourse.discountedPrice ? (
                                    <>
                                        <del style={{ color: 'var(--text-secondary)', marginRight: '0.5rem' }}>৳{activeCourse.price}</del>
                                        <strong style={{ color: 'var(--accent-teal)' }}>৳{activeCourse.discountedPrice}</strong>
                                    </>
                                ) : (
                                    <strong style={{ color: 'var(--accent-teal)' }}>৳{activeCourse.price}</strong>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="carousel-actions">
                        <Link to={`/course/${activeCourse._id}`} className="btn-primary" style={{ padding: '1rem 2rem' }}>Enroll Now <i className="ph ph-arrow-right"></i></Link>
                        <Link to={`/course/${activeCourse._id}`} className="btn-outline">View Details</Link>
                    </div>
                </div>

                <div className="carousel-image-area">
                    <img 
                        src={resolveCourseThumbnail(activeCourse)} 
                        alt="Course Thumbnail" 
                        loading="lazy"
                    />
                </div>
            </div>

            <div className="carousel-dots">
                {displayCourses.map((_, i) => (
                    <span key={i} className={`dot ${i === currentIndex ? 'active' : ''}`} onClick={() => setCurrentIndex(i)}></span>
                ))}
            </div>
        </section>
    );
}
