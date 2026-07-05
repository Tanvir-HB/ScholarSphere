import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { resolveCourseThumbnail } from '../utils/courseThumbnails';
import './CourseCatalog.css';

export default function CourseCatalog() {
    const [courses, setCourses] = useState([]);

    useEffect(() => {
        fetch('http://localhost:5000/api/courses')
            .then(res => res.json())
            .then(data => setCourses(data.data ? data.data.courses : []))
            .catch(err => console.error(err));
    }, []);

    return (
        <div className="catalog-container">
            <h1 className="catalog-title">Available <span className="highlight">Courses</span></h1>
            
            <div className="courses-grid" style={{ marginBottom: '4rem' }}>
                {courses.length > 0 ? courses.map(course => (
                    <div key={course._id} className="glass-panel course-card">
                        <div className="course-icon" style={{ backgroundImage: `url(${resolveCourseThumbnail(course)})`, backgroundSize: 'cover', backgroundPosition: 'center', height: '150px', borderRadius: '12px' }}>
                            {!resolveCourseThumbnail(course) && <i className="ph ph-laptop"></i>}
                        </div>
                        <h3 style={{ marginTop: '1rem' }}>{course.title}</h3>
                        <p>{course.overview || course.description}</p>
                        <div className="course-footer">
                            <span className="price">৳{course.discountedPrice || course.price}</span>
                            <Link to={`/course/${course._id}`} className="btn-primary">View Details</Link>
                        </div>
                    </div>
                )) : (
                    <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-secondary)'}}>
                        Loading courses or no courses available just yet. Check back soon!
                    </p>
                )}
            </div>
        </div>
    );
}
