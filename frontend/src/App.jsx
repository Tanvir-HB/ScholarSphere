import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Chatbot from './components/Chatbot';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

const Home = lazy(() => import('./pages/Home'));
const CourseCatalog = lazy(() => import('./pages/CourseCatalog'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard'));
const CourseDetail = lazy(() => import('./pages/CourseDetail'));
const Learn = lazy(() => import('./pages/Learn'));
const Notes = lazy(() => import('./pages/Notes'));
const Exams = lazy(() => import('./pages/Exams'));
const TakeExam = lazy(() => import('./pages/TakeExam'));
const ExamResult = lazy(() => import('./pages/ExamResult'));
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess'));
const PaymentFailed = lazy(() => import('./pages/PaymentFailed'));
const AdminCourses = lazy(() => import('./pages/AdminCourses'));
const AdminExams = lazy(() => import('./pages/AdminExams'));
const AdminNotes = lazy(() => import('./pages/AdminNotes'));
const AdminUsers = lazy(() => import('./pages/AdminUsers'));
const AdminClasses = lazy(() => import('./pages/AdminClasses'));
const Profile = lazy(() => import('./pages/Profile'));
const QnA = lazy(() => import('./pages/QnA'));
const StudentProgress = lazy(() => import('./pages/StudentProgress'));

function App() {
  return (
    <div className="app-container">
      <ScrollToTop />
      <Navbar />
      <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', color: '#fff' }}><p>Loading...</p></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<CourseCatalog />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />
          <Route path="/teacher-dashboard" element={<ProtectedRoute allowedRoles={['teacher', 'admin']}><TeacherDashboard /></ProtectedRoute>} />
          <Route path="/course/:id" element={<CourseDetail />} />
          <Route path="/course/:courseId/learn" element={<ProtectedRoute><Learn /></ProtectedRoute>} />
          <Route path="/notes/:courseId?" element={<Notes />} />
          <Route path="/exams" element={<Exams />} />
          <Route path="/take-exam/:examId" element={<ProtectedRoute><TakeExam /></ProtectedRoute>} />
          <Route path="/exam-result/:resultId" element={<ProtectedRoute><ExamResult /></ProtectedRoute>} />
          <Route path="/payment/success" element={<PaymentSuccess />} />
          <Route path="/payment/failed" element={<PaymentFailed />} />
          <Route path="/admin/courses" element={<ProtectedRoute allowedRoles={['admin']}><AdminCourses /></ProtectedRoute>} />
          <Route path="/admin/exams" element={<ProtectedRoute allowedRoles={['admin']}><AdminExams /></ProtectedRoute>} />
          <Route path="/admin/notes" element={<ProtectedRoute allowedRoles={['admin']}><AdminNotes /></ProtectedRoute>} />
          <Route path="/admin/classes" element={<ProtectedRoute allowedRoles={['admin']}><AdminClasses /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsers /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/progress/:userId" element={<StudentProgress />} />
          <Route path="/qna" element={<QnA />} />
        </Routes>
      </Suspense>
      <Footer />
      <Chatbot />
    </div>
  )
}

export default App;
