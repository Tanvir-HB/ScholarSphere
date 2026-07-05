// Map instructor names to their uploaded photos
const FACULTY_IMAGES = {
    'tanvir': '/faculty/Tanvir.jpeg',
    'sazid': '/faculty/Sazid.jpeg',
    'zaid': '/faculty/Zaid.jpeg',
};

// The 3 authorized faculty members
const AUTHORIZED_FACULTY_KEYS = ['tanvir', 'sazid', 'zaid'];

function getFacultyImage(name) {
    const lower = (name || '').toLowerCase();
    for (const [key, path] of Object.entries(FACULTY_IMAGES)) {
        if (lower.includes(key)) return path;
    }
    return null;
}

function isAuthorizedFaculty(name) {
    const lower = (name || '').toLowerCase();
    return AUTHORIZED_FACULTY_KEYS.some(key => lower.includes(key));
}

// Hardcoded faculty list — only show these 3
const HARDCODED_FACULTY = [
    { _id: 'f1', name: 'MD. Tanvir Hossain Bhuiyan', role: 'Dept of ECE, RUET', profileImage: '/faculty/Tanvir.jpeg' },
    { _id: 'f2', name: 'MD. Raouf Sazid', role: 'Dept of ECE, RUET', profileImage: '/faculty/Sazid.jpeg' },
    { _id: 'f3', name: 'Zaid Hossain', role: 'Dept of ECE, RUET', profileImage: '/faculty/Zaid.jpeg' }
];

export default function Faculty({ members }) {
    // Filter API members to only the 3 authorized ones, then fallback to hardcoded
    const filtered = members && members.length > 0
        ? members.filter(f => isAuthorizedFaculty(f.name))
        : [];

    const displayFaculty = (filtered.length > 0 ? filtered : HARDCODED_FACULTY).map(f => ({
        ...f,
        profileImage: getFacultyImage(f.name) || f.profileImage
    }));

    return (
        <section className="faculty-section">
            <div className="section-header">
                <h2>Our <span className="highlight">Expert Faculty</span></h2>
                <p>Learn from top-tier professionals dedicated to your success.</p>
            </div>

            <div className="faculty-grid">
                {displayFaculty.map(faculty => (
                    <div key={faculty._id} className="faculty-card">
                        <div className="faculty-image-wrapper">
                            <img src={faculty.profileImage || 'https://via.placeholder.com/150'} alt={faculty.name} />
                        </div>
                        <h4 className="faculty-name">{faculty.name}</h4>
                        <p className="faculty-role">{faculty.schoolCollege || faculty.college || faculty.role || 'Instructor'}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}
