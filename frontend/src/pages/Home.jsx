import { useState, useEffect } from 'react';
import Carousel from '../components/home/Carousel';
import PopularCourses from '../components/home/PopularCourses';
import Faculty from '../components/home/Faculty';
import AboutUs from '../components/home/AboutUs';

export default function Home() {
    const [courses, setCourses] = useState([]);
    const [faculty, setFaculty] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch courses and faculty
        const fetchData = async () => {
            try {
                // Fetch latest courses for Carousel and Popular Courses
                const coursesRes = await fetch('http://localhost:5000/api/courses');
                if (coursesRes.ok) {
                    const coursesData = await coursesRes.json();
                    setCourses(coursesData.data.courses || []);
                }

                // Fetch teachers (public endpoint)
                const teachersRes = await fetch('http://localhost:5000/api/users/teacher');
                if (teachersRes.ok) {
                    const teachersData = await teachersRes.json();
                    setFaculty(teachersData.data?.teachers || teachersData.data || []);
                }
            } catch (error) {
                console.error("Error fetching homepage data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>Loading ScholarSphere...</div>;
    }

    return (
        <div className="home-wrapper" style={{ display: 'flex', flexDirection: 'column' }}>
            <Carousel courses={courses} />
            <PopularCourses courses={courses} />
            <Faculty members={faculty} />
            <AboutUs />
        </div>
    );
}
