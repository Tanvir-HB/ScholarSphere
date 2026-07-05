import { Link } from 'react-router-dom';
import { resolveCourseThumbnail } from '../../utils/courseThumbnails';

export default function PopularCourses({ courses }) {
    const displayCourses = courses && courses.length > 0 ? courses.slice(0, 4) : [];

    return (
        <section className="popular-courses-section">
            <div className="section-header">
                <span className="badge-sub"><i className="ph ph-trend-up"></i> BEST SELLERS</span>
                <h2>Our Most <span className="highlight">Popular Courses</span></h2>
                <p>Join thousands of satisfied students and accelerate your academic journey with our top-rated programs.</p>
            </div>

            {displayCourses.length > 0 ? (
                <div className="courses-grid-flex">
                    {displayCourses.map(course => (
                        <div key={course._id} className="glass-card course-item">
                            <div className="course-image-wrapper">
                                <span className="course-badge hsc">{course.classType}</span>
                                <img src={resolveCourseThumbnail(course)} alt={course.title} />
                            </div>
                            <div className="course-card-content">
                                <div className="course-meta">
                                    <span><i className="ph ph-video-camera"></i> {course.classType}</span>
                                    <span><i className="ph ph-users"></i> {course.studentsEnrolled || 0}</span>
                                </div>
                                <h3 className="course-card-title">{course.title}</h3>
                                <div className="course-card-footer">
                                    <div className="price-block">
                                        {course.discountedPrice ? (
                                            <>
                                                <span className="price-current">৳{course.discountedPrice}</span>
                                                <span className="price-old">৳{course.price}</span>
                                            </>
                                        ) : (
                                            <span className="price-current">৳{course.price}</span>
                                        )}
                                    </div>
                                    <Link to={`/course/${course._id}`} className="btn-icon"><i className="ph ph-caret-right"></i></Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="empty-state-card">
                    <p>No popular courses available at the moment.</p>
                </div>
            )}

            <div className="section-footer">
                <Link to="/courses" className="btn-outline">View All Courses <i className="ph ph-arrow-right"></i></Link>
            </div>
        </section>
    );
}
