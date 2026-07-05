// Maps course titles (partial match) to their AI-generated thumbnail images
const COURSE_THUMBNAILS = {
    'physics': '/thumbnails/hsc_physics.png',
    'higher math': '/thumbnails/hsc_higher_math.png',
    'chemistry': '/thumbnails/hsc_chemistry.png',
    'ssc crash': '/thumbnails/ssc_crash.png',
    'circuit': '/thumbnails/circuit_systems.png',
};

/**
 * Returns a local thumbnail path for a course based on its title.
 * Falls back to null if no match is found.
 */
export function getCourseThumbnail(title) {
    const lower = (title || '').toLowerCase();
    for (const [key, path] of Object.entries(COURSE_THUMBNAILS)) {
        if (lower.includes(key)) return path;
    }
    return null;
}

/**
 * Resolves the best available thumbnail for a course.
 * Priority: local match by name > course.thumbnail from DB > fallback
 */
export function resolveCourseThumbnail(course, fallback = '') {
    return getCourseThumbnail(course?.title) || course?.thumbnail || fallback;
}
