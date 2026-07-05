# ScholarSphere — Complete Project Documentation

> **Purpose of this document:** To explain EVERY part of the ScholarSphere project from the very basics, so that anyone — even without web development experience — can understand how it works and answer technical questions about it.

---

## Table of Contents

1. [What Is This Project?](#1-what-is-this-project)
2. [Core Concepts You Need to Know First](#2-core-concepts)
3. [Technology Stack](#3-technology-stack)
4. [Project Folder Structure](#4-project-folder-structure)
5. [Backend — The Server Side](#5-backend)
6. [Frontend — The User Interface](#6-frontend)
7. [How Everything Connects — The Full Picture](#7-how-everything-connects)
8. [Database Design (Models)](#8-database-design)
9. [Authentication & Security](#9-authentication--security)
10. [API Routes — The Communication Channels](#10-api-routes)
11. [Key User Flows](#11-key-user-flows)
12. [How to Run the Project](#12-how-to-run-the-project)

---

## 1. What Is This Project?

**ScholarSphere** is a **Learning Management System (LMS)** — an online education platform similar to Coursera, Udemy, or Google Classroom. It allows:

- **Students** to browse courses, enroll (pay), watch video lectures, read notes, and take MCQ exams.
- **Teachers/Instructors** to create courses, upload videos, manage notes, and create exams.
- **Admins** to manage all users, courses, exams, and notes from a dashboard.

It is a **full-stack web application**, meaning it has two separate programs working together:

| Part | What it does | Analogy |
|------|-------------|---------|
| **Frontend** | What users see and interact with (buttons, pages, forms) | The restaurant dining area |
| **Backend** | The logic, database, and security behind the scenes | The kitchen and storage |

---

## 2. Core Concepts You Need to Know First

### 2.1 Client-Server Architecture

```
┌──────────────┐         HTTP Requests          ┌──────────────┐
│              │  ──── "Give me courses" ────►   │              │
│   FRONTEND   │                                 │   BACKEND    │
│  (Browser)   │  ◄──── JSON Response ────────   │  (Server)    │
│  Port 5173   │                                 │  Port 5000   │
└──────────────┘                                 └──────┬───────┘
                                                        │
                                                        ▼
                                                 ┌──────────────┐
                                                 │   MongoDB    │
                                                 │  (Database)  │
                                                 └──────────────┘
```

- The **frontend** runs in the user's web browser (Chrome, Firefox, etc.) at `http://localhost:5173`.
- The **backend** runs as a server on the computer at `http://localhost:5000`.
- The backend reads/writes data to **MongoDB**, a database (think of it as a giant organized filing cabinet).

### 2.2 What is an API?

**API** (Application Programming Interface) is a set of URLs that the frontend calls to get or send data. For example:

| Frontend Action | API URL Called | What Happens |
|----------------|---------------|--------------|
| User clicks "Login" | `POST /api/users/login` | Backend checks email & password |
| Homepage loads | `GET /api/courses` | Backend returns list of courses |
| Student submits exam | `POST /api/exams/submit` | Backend grades the exam |

### 2.3 What is JSON?

**JSON** (JavaScript Object Notation) is the format used to send data between frontend and backend. It looks like this:

```json
{
  "success": true,
  "data": {
    "user": {
      "name": "Tanvir",
      "email": "tanvir@ss.com",
      "role": "teacher"
    }
  }
}
```

### 2.4 HTTP Methods

| Method | Purpose | Example |
|--------|---------|---------|
| **GET** | Retrieve/read data | Get list of courses |
| **POST** | Create new data | Register new user |
| **PUT** | Update existing data | Edit a course |
| **DELETE** | Remove data | Delete a user |

---

## 3. Technology Stack

### 3.1 Frontend Technologies

| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 19.2.4 | JavaScript library for building user interfaces using reusable "components" |
| **Vite** | 8.0.4 | Development tool that serves the frontend during development (extremely fast) |
| **React Router DOM** | 7.14.0 | Handles page navigation without full page reloads (SPA) |
| **Vanilla CSS** | — | Custom styling with dark theme, glassmorphism effects |
| **Inter (Google Font)** | — | The font used throughout the site |
| **Phosphor Icons** | — | Icon library loaded via CDN in `index.html` |

### 3.2 Backend Technologies

| Technology | Version | Purpose |
|-----------|---------|---------|
| **Node.js** | — | JavaScript runtime that runs JavaScript outside the browser (on the server) |
| **Express** | 5.1.0 | Web framework for Node.js — handles HTTP requests and routing |
| **MongoDB** | — | NoSQL database — stores all data (users, courses, exams) |
| **Mongoose** | 8.18.0 | Library that provides a structured way to interact with MongoDB |
| **JWT (jsonwebtoken)** | 9.0.2 | Creates encrypted tokens for user authentication |
| **bcryptjs** | 3.0.3 | Hashes (encrypts) passwords before storing them |
| **Multer** | 2.0.2 | Handles file uploads (images) from forms |
| **Cloudinary** | 2.7.0 | Cloud service for storing uploaded images |
| **Nodemailer** | 7.0.10 | Sends emails (e.g., payment confirmation invoices) |
| **SSLCommerz** | 1.2.0 | Bangladeshi payment gateway integration |
| **UUID** | 11.1.0 | Generates unique IDs (for transactions, user IDs) |
| **CORS** | 2.8.5 | Allows the frontend (port 5173) to communicate with the backend (port 5000) |
| **dotenv** | 17.2.1 | Loads secret configuration from the `.env` file |
| **Nodemon** | 3.1.10 | Auto-restarts the server when code changes (development only) |

### 3.3 What is a "Single Page Application" (SPA)?

ScholarSphere is an **SPA**. This means:
- The browser loads **one HTML page** (`index.html`) once.
- When you click "Courses" or "Login", React **swaps the content** on the page without loading a new HTML file.
- This makes the app feel fast and smooth, like a mobile app.

---

## 4. Project Folder Structure

```
ScholarSphere/
├── backend/                    ← Server-side code
│   ├── .env                    ← Secret configuration (passwords, API keys)
│   ├── app.js                  ← ★ MAIN FILE — starts the server
│   ├── package.json            ← Lists all backend dependencies
│   ├── seedData.js             ← Script to populate DB with sample data
│   ├── seedCircuit.js          ← Script to add Circuit & Systems course
│   ├── seedTeacher.js          ← Script to add teacher users
│   ├── config/
│   │   ├── database.js         ← Connects to MongoDB
│   │   ├── firebase.js         ← Firebase config (legacy, not actively used)
│   │   └── sslcommerz.js       ← Payment gateway logic
│   ├── models/                 ← Database schemas (data structure definitions)
│   │   ├── User.js
│   │   ├── Course.js
│   │   ├── Exam.js
│   │   ├── Result.js
│   │   ├── Notes.js
│   │   ├── Transaction.js
│   │   ├── Enrollment.js
│   │   ├── Coupon.js
│   │   ├── Progress.js
│   │   ├── Settings.js
│   │   └── Subject.js
│   ├── controllers/            ← Business logic for each feature
│   │   ├── userController.js
│   │   ├── courseController.js
│   │   ├── examController.js
│   │   ├── notesController.js
│   │   ├── transactionController.js
│   │   ├── enrollmentController.js
│   │   ├── couponController.js
│   │   ├── statsController.js
│   │   ├── subjectController.js
│   │   ├── progressController.js
│   │   ├── settingsController.js
│   │   └── contactController.js
│   ├── routes/                 ← URL path definitions
│   │   ├── userRoutes.js
│   │   ├── courseRoutes.js
│   │   ├── examRoutes.js
│   │   ├── notesRoutes.js
│   │   ├── transactionRoutes.js
│   │   ├── enrollmentRoutes.js
│   │   ├── couponRoutes.js
│   │   ├── statsRoutes.js
│   │   ├── subjectRoutes.js
│   │   ├── progressRoutes.js
│   │   ├── settingRoutes.js
│   │   └── contactRoutes.js
│   ├── middleware/             ← Functions that run BETWEEN request and response
│   │   ├── authMiddleware.js   ← Verifies JWT tokens
│   │   ├── roleMiddleware.js   ← Checks user role permissions
│   │   ├── accessMiddleware.js ← Course access checks
│   │   ├── upload.js           ← Course image upload (Cloudinary)
│   │   └── uploadProfile.js    ← Profile image upload (Cloudinary)
│   ├── utils/                  ← Helper/utility classes
│   │   ├── customError.js      ← Custom error class
│   │   └── responseHandler.js  ← Standardized API response format
│   └── services/               ← External service integrations
│       ├── emailService.js     ← Email sending (Nodemailer)
│       └── googleDrive.js      ← Google Drive API integration
│
├── frontend/                   ← Client-side code
│   ├── index.html              ← ★ THE ONE HTML FILE (entry point)
│   ├── vite.config.js          ← Vite build tool configuration
│   ├── package.json            ← Lists all frontend dependencies
│   ├── public/                 ← Static files served directly
│   │   ├── favicon.svg
│   │   ├── faculty/            ← Instructor photos
│   │   │   ├── Tanvir.jpeg
│   │   │   ├── Sazid.jpeg
│   │   │   └── Zaid.jpeg
│   │   └── thumbnails/         ← AI-generated course thumbnails
│   │       ├── hsc_physics.png
│   │       ├── ssc_crash.png
│   │       └── circuit_systems.png
│   └── src/                    ← Source code
│       ├── main.jsx            ← ★ JavaScript entry point
│       ├── App.jsx             ← ★ Main component with all routes
│       ├── App.css             ← Global app styles
│       ├── index.css           ← CSS reset and base styles
│       ├── context/
│       │   └── AuthContext.jsx  ← Global authentication state
│       ├── utils/
│       │   └── courseThumbnails.js ← Maps course names to local images
│       ├── components/
│       │   ├── Navbar.jsx       ← Top navigation bar
│       │   ├── Navbar.css
│       │   ├── Footer.jsx       ← Bottom footer
│       │   ├── Footer.css
│       │   └── home/
│       │       ├── Carousel.jsx      ← Hero image slider
│       │       ├── PopularCourses.jsx ← Course cards grid
│       │       ├── Faculty.jsx        ← Instructor profiles
│       │       ├── AboutUs.jsx        ← About section
│       │       └── HomeComponents.css ← Styles for all home components
│       └── pages/
│           ├── Home.jsx              ← Landing page
│           ├── Login.jsx             ← Login form
│           ├── Signup.jsx            ← Registration form
│           ├── CourseCatalog.jsx     ← All courses list
│           ├── CourseDetail.jsx      ← Single course details + enroll button
│           ├── Learn.jsx             ← Video player + playlist
│           ├── Exams.jsx             ← List of available exams
│           ├── TakeExam.jsx          ← Exam interface with timer
│           ├── ExamResult.jsx        ← Score + answer review
│           ├── Notes.jsx             ← Study materials (Google Drive links)
│           ├── StudentDashboard.jsx  ← Student's enrolled courses
│           ├── TeacherDashboard.jsx  ← Instructor panel
│           ├── Profile.jsx           ← User profile editor
│           ├── PaymentSuccess.jsx    ← Post-payment success page
│           ├── PaymentFailed.jsx     ← Post-payment failure page
│           ├── AdminCourses.jsx      ← Admin: manage courses
│           ├── AdminExams.jsx        ← Admin: manage exams
│           ├── AdminNotes.jsx        ← Admin: manage notes
│           └── AdminUsers.jsx        ← Admin: manage users
│
└── Instructor Pictures/        ← Original instructor photos
    ├── Tanvir.jpeg
    ├── Sazid.jpeg
    └── Zaid.jpeg
```

---

## 5. Backend — The Server Side

### 5.1 Entry Point: `app.js`

This is the **main file** that starts everything. When you run `npm run dev`, Node.js executes this file. Here's what it does step-by-step:

1. **Loads environment variables** from `.env` using `dotenv`.
2. **Creates an Express app** — Express is the web server framework.
3. **Configures middleware** (functions that process every request):
   - `cors()` — Allows the frontend at port 5173 to talk to the backend at port 5000.
   - `express.json()` — Parses incoming JSON data from request bodies.
   - `express.urlencoded()` — Parses form data.
   - `cookieParser()` — Reads cookies sent by the browser.
4. **Connects to MongoDB** database.
5. **Registers all API routes** (e.g., `/api/users`, `/api/courses`, `/api/exams`).
6. **Sets up error handling** — catches any errors and returns proper error responses.
7. **Starts listening** on port 5000.

### 5.2 The `.env` File (Environment Variables)

This file stores **secret configuration** that should never be shared publicly:

```
PORT=5000                              ← Which port the server runs on
DATABASE_URL=mongodb://localhost:27017/scholarsphere  ← MongoDB connection string
FRONTEND_URL=http://localhost:5173     ← Where the frontend lives
JWT_SECRET=super_secret_key            ← Secret key for encrypting tokens
CLOUDINARY_CLOUD_NAME=...             ← Image hosting service credentials
EMAIL_USER=...                         ← Email account for sending invoices
```

### 5.3 Database Connection: `config/database.js`

A simple 4-line file that:
1. Reads the `DATABASE_URL` from `.env`.
2. Uses Mongoose to connect to that MongoDB database.
3. Exports the connection object so `app.js` can monitor it.

### 5.4 Models — Data Structure Definitions

**Models** define the **shape** of data stored in MongoDB. Think of them as blueprints for each type of data. Each model maps to a **collection** (like a table in a spreadsheet).

#### User Model (`models/User.js`)
Stores information about every person on the platform.

| Field | Type | Purpose |
|-------|------|---------|
| `userId` | String (unique) | Internal unique identifier (UUID) |
| `name` | String | Full name |
| `email` | String (unique) | Email address (used for login) |
| `password` | String | Hashed (encrypted) password — never stored in plain text |
| `phone` | String | Phone number |
| `guardianPhone` | String | Guardian's phone (for students) |
| `schoolCollege` | String | School/college name |
| `session` | String | Academic session |
| `facebookId` | String | Facebook profile ID |
| `role` | String | One of: `student`, `teacher`, `moderator`, `admin` |
| `profileImage` | String | URL to profile picture (stored on Cloudinary) |
| `purchasedCourses` | Array of IDs | List of courses the user has bought |

#### Course Model (`models/Course.js`)
Stores information about each course.

| Field | Type | Purpose |
|-------|------|---------|
| `title` | String (unique) | Course name |
| `thumbnail` | String | URL to course image |
| `classType` | String | `SSC`, `HSC`, or `ADMISSION` |
| `price` | Number | Full price in BDT |
| `discountedPrice` | Number | Sale price |
| `instructors` | Array of User IDs | Teachers assigned to this course |
| `overview` | String | Short description |
| `description` | String | Full HTML description |
| `videos` | Array of Objects | Each has: `title`, `url`, `duration`, `order` |
| `studentsEnrolled` | Number | Count of enrolled students |

#### Exam Model (`models/Exam.js`)
Stores MCQ exams linked to courses.

| Field | Type | Purpose |
|-------|------|---------|
| `title` | String | Exam name |
| `courseId` | Course ID | Which course this exam belongs to |
| `duration` | Number | Time limit in minutes |
| `totalMarks` | Number | Maximum score |
| `passMarks` | Number | Minimum score to pass |
| `questions` | Array | Each question has: `questionText`, `options` (array of 4 strings), `correctOption` (index 0-3), `marks` |
| `isActive` | Boolean | Whether students can take this exam |

#### Result Model (`models/Result.js`)
Stores a student's exam submission.

| Field | Type | Purpose |
|-------|------|---------|
| `userId` | User ID | Who took the exam |
| `examId` | Exam ID | Which exam was taken |
| `score` | Number | Points earned |
| `totalMarks` | Number | Points possible |
| `correctAnswers` | Number | Count of correct answers |
| `wrongAnswers` | Number | Count of wrong answers |
| `answers` | Array | Each answer: `questionId`, `selectedOption`, `isCorrect` |

#### Note Model (`models/Notes.js`)
Stores study materials as Google Drive links.

| Field | Type | Purpose |
|-------|------|---------|
| `title` | String | Note title |
| `content` | String | Description text |
| `fileUrl` | String | Google Drive/Docs link (validated) |
| `createdBy` | User ID | Who created it |

#### Transaction Model (`models/Transaction.js`)
Records every payment attempt.

| Field | Type | Purpose |
|-------|------|---------|
| `userId` | User ID | Who paid |
| `courseId` | Course ID | What they paid for |
| `amount` | Number | Payment amount in BDT |
| `tranId` | String (unique) | Transaction identifier (UUID) |
| `status` | String | `initiated`, `success`, `failed`, or `cancelled` |

#### Enrollment Model (`models/Enrollment.js`)
Detailed record of each course enrollment with student information.

| Field | Type | Purpose |
|-------|------|---------|
| `user` | User ID | The enrolled student |
| `course` | Course ID | The course enrolled in |
| `phone`, `facebookId`, `schoolCollege`, `session` | Strings | Student info at enrollment time |
| `transactionId` | String | Link to the payment |
| `amount` | Number | Amount paid |
| `isAcceptedToFacebookGroup` | Boolean | Whether student was added to the class Facebook group |

### 5.5 Controllers — Business Logic

Controllers contain the actual logic for each feature. They receive requests, process them, interact with the database, and send responses.

#### User Controller (`controllers/userController.js`)
12 functions handling all user operations:

| Function | What it does |
|----------|-------------|
| `register` | Creates a new user account: validates input → checks if email exists → hashes password → generates UUID → creates user in MongoDB → generates JWT token → sends it back |
| `login` | Authenticates a user: finds user by email → compares password hash → generates JWT token |
| `logout` | Clears the authentication cookie |
| `getProfile` | Returns the logged-in user's full profile including their purchased courses |
| `getTeachers` | Public endpoint — returns all users with `role: 'teacher'` (used on homepage Faculty section) |
| `updateProfile` | Updates user fields like name, phone, college, etc. |
| `updateRole` | Admin-only — changes a user's role (student → teacher, etc.) |
| `filterUsers` | Admin-only — searches users by role, school, college |
| `listUsers` | Admin-only — returns all users |
| `deleteUser` | Admin-only — removes a user (can't delete yourself) |
| `getUserById` | Admin-only — gets a specific user by their MongoDB ID |
| `uploadProfileImage` | Uploads a profile picture via Multer → Cloudinary, saves URL to user record |

#### Exam Controller (`controllers/examController.js`)
Handles the entire exam lifecycle:

| Function | What it does |
|----------|-------------|
| `createExam` | Admin/Teacher creates a new exam with questions |
| `updateExam` | Edit exam details |
| `deleteExam` | Remove an exam and all its results |
| `getExamsByCourse` | Get exams for a specific course (hides questions) |
| `getAllExams` | Get all active exams |
| `getExamById` | Get full exam details — **strips `correctOption` from questions for students** (anti-cheating) |
| `submitExam` | Grades the exam: loops through each question → compares student's answer with `correctOption` → calculates score → saves Result |
| `getUserResults` | Gets all exam results for the logged-in student |
| `getResultById` | Gets a specific result with full question details (for review screen) |

### 5.6 Routes — URL Mapping

Routes connect URL paths to controller functions. They also apply **middleware** (security checks) before reaching the controller.

Example from `routes/courseRoutes.js`:
```javascript
router.post('/', authMiddleware, roleMiddleware(['admin']), upload.single('thumbnail'), CourseController.createCourse);
```
This means: When someone sends a POST request to `/api/courses`:
1. First, `authMiddleware` checks if they're logged in.
2. Then, `roleMiddleware(['admin'])` checks if they're an admin.
3. Then, `upload.single('thumbnail')` handles the image upload.
4. Finally, `CourseController.createCourse` runs the logic.

### 5.7 Middleware — The Security Guards

Middleware functions run **between** receiving a request and executing the controller. They act as checkpoints.

#### Auth Middleware (`middleware/authMiddleware.js`)
1. Extracts the JWT token from the cookie or `Authorization` header.
2. Verifies the token using `JWT_SECRET`.
3. Finds the user in MongoDB by their `userId` from the token.
4. Attaches the full user object to `req.user` so controllers can access it.
5. If any step fails, returns a 401 "Unauthorized" error.

#### Role Middleware (`middleware/roleMiddleware.js`)
Takes a list of allowed roles (e.g., `['admin', 'teacher']`).
Returns 403 "Forbidden" if the user's role isn't in the list.

#### Upload Middleware (`middleware/upload.js`)
Uses **Multer** with **Cloudinary** storage:
- Accepts only image files (JPEG, PNG, WebP).
- Maximum file size: 10MB.
- Automatically uploads to Cloudinary and returns a URL.

### 5.8 Utils — Helper Classes

#### `CustomError` — A custom Error class with HTTP status codes (400, 404, 500, etc.).
#### `ResponseHandler` — Standardizes all API responses to this format:
```json
{
  "success": true,
  "status": "success",
  "message": "Description of what happened",
  "data": { ... }
}
```

### 5.9 Payment System (`config/sslcommerz.js`)

The payment system is currently **bypassed** for development/testing:
- When a student clicks "Enroll Now", instead of redirecting to a real payment page, the system immediately marks the transaction as `success`, enrolls the student, and redirects to the success page.
- In production, it would integrate with **SSLCommerz** (a Bangladeshi payment gateway similar to PayPal).

### 5.10 Seed Scripts

These are one-time scripts to populate the database with sample data:

| Script | What it creates |
|--------|----------------|
| `seedData.js` | 5 users (1 student, 1 admin, 3 teachers) + 2 courses (HSC Physics, SSC Crash Course) |
| `seedCircuit.js` | 1 course (Circuit & Systems-I) + 1 note (Google Drive PDF) + 1 exam (5 MCQ quiz) |
| `seedTeacher.js` | Additional teacher user setup |

All users have password `1234` for testing.

---

## 6. Frontend — The User Interface

### 6.1 How the Frontend Starts

```
Browser loads index.html
    → loads main.jsx
        → wraps App in BrowserRouter (enables page navigation)
        → wraps App in AuthProvider (provides login state to all pages)
            → renders App.jsx
                → renders Navbar + current page Route + Footer
```

#### `index.html`
The single HTML file. Contains:
- Google Font (Inter) link
- Phosphor Icons CDN script
- A `<div id="root">` where React renders everything
- A `<script>` tag loading `main.jsx`

#### `main.jsx`
The JavaScript entry point. It:
1. Imports React, React Router, and AuthProvider.
2. Creates a React "root" attached to the `<div id="root">` in `index.html`.
3. Renders the app wrapped in `StrictMode > BrowserRouter > AuthProvider > App`.

#### `App.jsx`
The main layout component. It:
1. Defines a `ScrollToTop` component that scrolls to the top on every page navigation.
2. Renders the **Navbar** at the top.
3. Defines all **Routes** (URL → Page mappings).
4. Renders the **Footer** at the bottom.

### 6.2 Authentication Context (`context/AuthContext.jsx`)

**React Context** is a way to share data across all components without passing it through every level.

The `AuthProvider`:
- Stores the current `user` object and a `loading` flag.
- On app load, checks `localStorage` for a saved JWT token, and if found, calls `GET /api/users/getMe` to restore the session.
- Provides `login(user, token)` and `logout()` functions to all components.
- Every component can access the user's login state via `useContext(AuthContext)`.

### 6.3 Components — Reusable UI Pieces

#### Navbar (`components/Navbar.jsx`)
The top navigation bar. Shows different links based on login state:
- **Always visible:** HOME, COURSES
- **Logged in:** EXAMS, NOTES, DASHBOARD (student) or INSTRUCTOR (teacher/admin)
- **Not logged in:** LOGIN button
- **Logged in:** LOGOUT button (red)
- All links have `onClick={scrollToTop}` so clicking them scrolls the page to the top.

#### Footer (`components/Footer.jsx`)
The bottom section with:
- Company info and description
- Navigation links (Explore section)
- Contact information
- Email subscription form
- Social media icons
- Copyright notice

#### Home Components (`components/home/`)

| Component | Purpose |
|-----------|---------|
| `Carousel.jsx` | Auto-sliding hero banner showing courses with title, price, badges, and thumbnail. Slides every 5 seconds with prev/next buttons. |
| `PopularCourses.jsx` | Grid of up to 4 course cards with thumbnails, prices, and "View Details" links. |
| `Faculty.jsx` | Displays instructor photos and names. Uses a name→image mapping to always show the correct uploaded photos. |
| `AboutUs.jsx` | Static section about the platform. |

### 6.4 Pages — Individual Screens

#### Public Pages (No login required)

| Page | URL | What it does |
|------|-----|-------------|
| `Home.jsx` | `/` | Fetches courses and teachers from API, renders Carousel + PopularCourses + Faculty + AboutUs |
| `CourseCatalog.jsx` | `/courses` | Fetches all courses, displays them as cards with thumbnails, prices, and "View Details" buttons |
| `CourseDetail.jsx` | `/course/:id` | Shows full course info, thumbnail, price, enrolled count. Has "Enroll Now" (for non-enrolled) or "Continue Learning" (for enrolled) button |
| `Login.jsx` | `/login` | Email + password form → calls `POST /api/users/login` → stores token in localStorage → navigates to home |
| `Signup.jsx` | `/signup` | Name + email + password form → calls `POST /api/users/register` → auto-logs in → navigates to home |

#### Student Pages (Login required)

| Page | URL | What it does |
|------|-----|-------------|
| `StudentDashboard.jsx` | `/dashboard` | Shows enrolled courses with progress indicators |
| `Learn.jsx` | `/course/:courseId/learn` | Video player with playlist sidebar. Supports YouTube embeds and direct video URLs. Links to Notes and Exams. |
| `Exams.jsx` | `/exams` | Lists all available exams with duration, marks, and question count |
| `TakeExam.jsx` | `/take-exam/:examId` | Two-phase exam: **Start Screen** (instructions + countdown) → **Exam Interface** (questions, option buttons, timer, submit). Auto-submits when time runs out. |
| `ExamResult.jsx` | `/exam-result/:resultId` | Score display, correct/wrong breakdown, detailed answer review showing what you picked vs. the correct answer |
| `Notes.jsx` | `/notes/:courseId?` | Lists study materials with Google Drive links |
| `Profile.jsx` | `/profile` | Edit personal info (name, phone, college, etc.), upload profile picture |
| `PaymentSuccess.jsx` | `/payment/success` | Shows "Enrollment Successful" message after payment |
| `PaymentFailed.jsx` | `/payment/failed` | Shows "Payment Failed" message with retry option |

#### Admin Pages (Admin login required)

| Page | URL | What it does |
|------|-----|-------------|
| `AdminCourses.jsx` | `/admin/courses` | Create, edit, delete courses. Upload thumbnails, add videos, manage instructors. |
| `AdminExams.jsx` | `/admin/exams` | Create, edit, delete exams. Add questions with 4 options and mark the correct one. |
| `AdminNotes.jsx` | `/admin/notes` | Create, edit, delete notes. Add Google Drive links. |
| `AdminUsers.jsx` | `/admin/users` | View all users, change roles, delete accounts. |

### 6.5 Course Thumbnail System (`utils/courseThumbnails.js`)

Since course thumbnails aren't stored in the database, this utility maps course titles to local AI-generated images:

```javascript
'physics' → '/thumbnails/hsc_physics.png'
'ssc crash' → '/thumbnails/ssc_crash.png'
'circuit' → '/thumbnails/circuit_systems.png'
```

The `resolveCourseThumbnail(course)` function checks the course title, and if it contains a keyword, returns the matching local image. This is used in Carousel, PopularCourses, CourseCatalog, and CourseDetail.

---

## 7. How Everything Connects — The Full Picture

### Request Flow Example: Student Enrolls in a Course

```
1. Student clicks "Enroll Now" on CourseDetail.jsx
      ↓
2. Frontend sends POST to /api/transactions/initiate
   with: { courseId, phone, facebookId, schoolCollege, session }
   and: Authorization: Bearer <JWT_TOKEN>
      ↓
3. Backend receives the request at transactionRoutes.js
      ↓
4. authMiddleware.js runs:
   - Extracts JWT token from Authorization header
   - Verifies token → gets userId
   - Finds user in MongoDB → attaches to req.user
      ↓
5. sslcommerz.js → initiatePayment() runs:
   - Validates courseId
   - Checks user isn't already enrolled
   - Creates Transaction record (status: 'success')
   - Adds course to user.purchasedCourses
   - Increments course.studentsEnrolled
   - Creates Enrollment record
   - Returns paymentUrl → /payment/success?tranId=...
      ↓
6. Frontend redirects browser to PaymentSuccess.jsx
      ↓
7. Student sees "Enrollment Successful!" message
```

---

## 8. Database Design

```mermaid
erDiagram
    User ||--o{ Enrollment : enrolls
    User ||--o{ Result : takes
    User ||--o{ Transaction : pays
    User ||--o{ Note : creates
    Course ||--o{ Enrollment : has
    Course ||--o{ Exam : contains
    Course ||--o{ Transaction : purchased_via
    Exam ||--o{ Result : produces
    User }o--o{ Course : purchasedCourses
    Course }o--o{ User : instructors
```

---

## 9. Authentication & Security

### How Login Works (Step by Step)

1. **User enters email + password** on Login.jsx.
2. **Frontend sends** `POST /api/users/login` with `{ email, password }`.
3. **Backend finds user** by email in MongoDB.
4. **bcrypt.compare()** checks if the entered password matches the stored hash.
   - Passwords are **never stored in plain text**. They're hashed (one-way encryption).
   - Example: `"1234"` becomes `"$2a$10$K8r..."` — you can't reverse it.
5. **JWT token is generated**: `jwt.sign({ uid: userId }, JWT_SECRET, { expiresIn: '7d' })`.
   - This creates an encrypted string containing the user's ID.
   - It expires after 7 days.
6. **Token is sent back** in the response AND set as an httpOnly cookie.
7. **Frontend stores the token** in `localStorage`.

### How Protected Routes Work

1. Frontend sends every API request with ```Authorization: Bearer <token>```.
2. Backend's `authMiddleware` intercepts the request.
3. It decodes the token using `JWT_SECRET` to get the `userId`.
4. It looks up the full user record in MongoDB.
5. It attaches `req.user` with all user details.
6. If the token is invalid/expired, it returns 401.

### Role-Based Access Control (RBAC)

4 roles with increasing privileges:

| Role | Can do |
|------|--------|
| `student` | Browse courses, enroll, watch videos, take exams, view notes |
| `teacher` | Everything a student can + create/edit courses, exams, notes |
| `moderator` | Teacher abilities + some admin features |
| `admin` | Everything — manage all users, courses, exams, delete accounts |

---

## 10. API Routes — The Communication Channels

### User Routes (`/api/users`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/register` | No | Create new account |
| POST | `/login` | No | Login |
| POST | `/logout` | Yes | Logout |
| GET | `/profile` | Yes | Get your profile |
| PUT | `/profile` | Yes | Update your profile |
| POST | `/profile/upload-image` | Yes | Upload profile picture |
| GET | `/getMe` | Yes | Quick auth check |
| GET | `/teacher` | No | Public — list all teachers |
| PUT | `/role` | Admin | Change user role |
| GET | `/` | Admin | List all users |
| GET | `/filter` | Admin | Search users |
| GET | `/:userId` | Admin | Get specific user |
| DELETE | `/:userId` | Admin | Delete user |

### Course Routes (`/api/courses`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/` | No | List all courses |
| GET | `/:courseId` | No | Get course details |
| POST | `/` | Admin | Create course (with optional thumbnail upload) |
| PUT | `/:courseId` | Admin/Teacher | Update course |
| DELETE | `/:courseId` | Admin | Delete course |
| POST | `/enroll` | Yes | Enroll in a course |

### Exam Routes (`/api/exams`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/` | Yes | List all active exams |
| GET | `/:examId` | Yes | Get exam (hides answers for students) |
| GET | `/course/:courseId` | Yes | Get exams for a course |
| POST | `/create` | Admin/Teacher | Create exam |
| PUT | `/:examId` | Admin/Teacher | Update exam |
| DELETE | `/:examId` | Admin/Teacher | Delete exam |
| POST | `/submit` | Yes | Submit exam answers |
| GET | `/results/me` | Yes | Get your results |
| GET | `/results/:resultId` | Yes | Get specific result details |

### Transaction Routes (`/api/transactions`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/initiate` | Yes | Start payment/enrollment |
| POST | `/success` | No | Payment success callback |
| POST | `/fail` | No | Payment failure callback |
| GET | `/listTransaction` | Admin | All transactions |
| GET | `/userTransactions` | Yes | Your transactions |

---

## 11. Key User Flows

### Flow 1: New Student Registers and Takes an Exam

```
1. Visit homepage → Click "LOGIN" → Click "Sign up"
2. Fill name, email, password → Submit
3. Backend creates user → returns JWT → stored in localStorage
4. Redirected to homepage (now logged in)
5. Browse courses → Click "View Details"
6. Click "Enroll Now" → Payment bypassed → Redirected to success page
7. Go to Exams → Select an exam → Click "Start Exam"
8. See instructions → Click "Start Exam"
9. Timer starts → Answer MCQ questions → Click "Submit"
10. See score, correct/wrong count, and detailed answer review
```

### Flow 2: Admin Creates a Course with Exam

```
1. Login as admin (teacher@ss.com / 1234)
2. Navigate to /admin/courses
3. Fill course title, type, price → Upload thumbnail → Submit
4. Navigate to /admin/exams
5. Select course → Add exam title, duration
6. Add questions with 4 options, mark correct answer
7. Save exam → Now visible to enrolled students
```

---

## 12. How to Run the Project

### Prerequisites
- **Node.js** installed (v18+)
- **MongoDB** installed and running locally on port 27017

### Steps

```bash
# 1. Start MongoDB (if not already running)
mongod

# 2. Start the Backend
cd ScholarSphere/backend
npm install          # Install dependencies (first time only)
npm run dev          # Starts server on port 5000

# 3. Seed the Database (first time only)
node seedData.js     # Creates users + courses
node seedCircuit.js  # Creates Circuit course + exam

# 4. Start the Frontend (in a new terminal)
cd ScholarSphere/frontend
npm install          # Install dependencies (first time only)
npm run dev          # Starts dev server on port 5173

# 5. Open browser
# Visit http://localhost:5173
```

### Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | teacher@ss.com | 1234 |
| Student | student@ss.com | 1234 |
| Teacher (Tanvir) | tanvir@ss.com | 1234 |
| Teacher (Raouf) | raouf@ss.com | 1234 |
| Teacher (Zaid) | zaid@ss.com | 1234 |

---

## Glossary of Technical Terms

| Term | Meaning |
|------|---------|
| **API** | A set of URLs that programs use to communicate with each other |
| **JWT** | JSON Web Token — an encrypted string that proves a user is logged in |
| **Hash** | A one-way encryption of a password — you can verify against it but can't reverse it |
| **Middleware** | A function that runs between receiving a request and processing it |
| **Schema** | A blueprint defining what fields a data record can have |
| **Model** | A JavaScript class created from a schema, used to read/write database records |
| **Controller** | A function containing the business logic for a feature |
| **Route** | A URL pattern mapped to a controller function |
| **Component** | A reusable piece of UI in React (like a building block) |
| **State** | Data that a React component remembers and can change (causes re-render) |
| **Props** | Data passed from a parent component to a child component |
| **Context** | A React mechanism for sharing data globally without passing props |
| **SPA** | Single Page Application — loads once, then swaps content dynamically |
| **CORS** | Cross-Origin Resource Sharing — security rule allowing different ports to communicate |
| **CRUD** | Create, Read, Update, Delete — the four basic database operations |
| **Populate** | Mongoose function that replaces an ID reference with the full related document |
| **Lean** | Mongoose optimization that returns plain objects instead of full Mongoose documents |
| **Upsert** | Update if exists, Insert if not — used in seed scripts |

---

*Document generated for ScholarSphere LMS — ECE 2100 Project, Dept. of ECE, RUET*
