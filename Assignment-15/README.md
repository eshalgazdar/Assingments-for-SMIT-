# Student Profile & Secure Account Management System

## Project Overview

The Student Profile & Secure Account Management System is a REST API developed using Node.js, Express.js, and MongoDB. It allows students to register, log in securely, view their profiles, and upload profile pictures. It also provides admin functionality to view all registered students and delete student accounts.

The system uses JWT authentication, bcrypt password hashing, Cloudinary for image storage, and Nodemailer for sending welcome emails.

## Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- bcrypt
- JSON Web Token (JWT)
- Multer
- Cloudinary
- Nodemailer
- Helmet
- CORS
- Express Rate Limit
- Express Validator
- Thunder Client

## Project Features

### 1. Student Registration
- Students can register using their name, email, password, and course.
- Email addresses must be valid and unique.
- Passwords must contain at least 8 characters.
- Passwords are hashed using bcrypt before being stored.
- New registrations automatically receive the student role.
- A profile picture is required during registration.
- A welcome email is sent after successful registration.

### 2. Student Login
- Students can log in using their email and password.
- Passwords are verified using bcrypt.
- JWT tokens are generated after successful login.
- Tokens expire after 15 minutes.

### 3. Authentication
- Protected routes require a valid JWT token.
- Authentication middleware verifies the token.
- Unauthorized users cannot access protected routes.

### 4. Profile Management
- Students can view their own profiles.
- Students can upload or update their profile pictures.
- Profile pictures are stored using Cloudinary.
- Only JPG, JPEG, and PNG images are accepted.
- Maximum image size is 2 MB.

### 5. Admin Functionality
- Admin accounts are created separately using a seed script.
- Admins can view all registered students.
- Admins can delete student accounts.
- Students cannot access admin-only routes.

### 6. Security Features
- Password hashing using bcrypt.
- JWT authentication.
- Role-based authorization.
- Helmet security middleware.
- CORS configuration.
- Login rate limiting.
- Input validation.
- Environment variables for sensitive credentials.
- Centralized error handling.

### 7. Email Notification
- Nodemailer sends a welcome email after registration.
- The email includes the student's name, course, and registration confirmation.

## Project Structure

```text
Assignment-15/
│
├── config/
│   ├── db.js
│   ├── cloudinary.js
│   └── mailer.js
│
├── controllers/
│   ├── authController.js
│   ├── studentController.js
│   └── adminController.js
│
├── middleware/
│   ├── authMiddleware.js
│   ├── roleMiddleware.js
│   ├── uploadMiddleware.js
│   └── validationMiddleware.js
│
├── models/
│   └── Student.js
│
├── routes/
│   ├── authRoutes.js
│   ├── studentRoutes.js
│   └── adminRoutes.js
│
├── .env
├── .env.example
├── .gitignore
├── package.json
├── seedAdmin.js
├── server.js
└── README.md
```

## Installation and Setup

### Step 1: Install Dependencies

Open the terminal in the project folder and run:

```bash
npm install
```

### Step 2: Configure Environment Variables

Create a `.env` file in the main project folder.

Add the following variables:

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=15m

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_email_app_password
EMAIL_FROM=Student Portal <your_email@gmail.com>

ADMIN_NAME=Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password
ADMIN_COURSE=Computer Engineering
```

Replace the example values with your actual credentials.

**Important:** Never upload your `.env` file or expose your passwords, API keys, or JWT secret on GitHub.

### Step 3: Connect MongoDB Atlas

1. Create a MongoDB Atlas account.
2. Create a database cluster.
3. Create a Database Access user.
4. Configure Network Access.
5. Copy the MongoDB connection string.
6. Add the connection string to `MONGODB_URI` in your `.env` file.

### Step 4: Configure Cloudinary

1. Create a Cloudinary account.
2. Open the Cloudinary Dashboard.
3. Copy your Cloud Name.
4. Copy your API Key.
5. Copy your API Secret.
6. Add these values to the `.env` file.

### Step 5: Configure Nodemailer

1. Configure an email account for SMTP.
2. Obtain the required SMTP credentials or app password.
3. Add them to the `.env` file.
4. Test the welcome email functionality.

### Step 6: Create the Admin Account

Run:

```bash
node seedAdmin.js
```

The admin account will be created using the details specified in the `.env` file.

### Step 7: Start the Server

Run:

```bash
npm start
```

The server will run at:

```text
http://localhost:5000
```

## API Endpoints

### Authentication Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new student |
| POST | `/api/auth/login` | Login student or admin |

### Student Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/student/profile` | View own profile |
| PATCH | `/api/student/profile-image` | Update profile picture |

### Admin Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/students` | View all students |
| DELETE | `/api/admin/students/:id` | Delete a student |

## Testing with Thunder Client

Thunder Client was used to test the REST API endpoints directly inside Visual Studio Code.

The following tests were performed:

1. Successful student registration.
2. Duplicate email registration.
3. Invalid email validation.
4. Successful student login.
5. Incorrect password validation.
6. Viewing student profile using JWT authentication.
7. Accessing protected routes without a token.
8. Uploading a profile picture.
9. Successful admin login.
10. Viewing all students as admin.
11. Preventing student access to admin routes.
12. Deleting a student as admin.
13. Rejecting unsupported image formats.
14. Rejecting images larger than 2 MB.
15. Testing login rate limiting.
16. Testing welcome email delivery.

## Expected HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Student registered successfully |
| 400 | Invalid input or unsupported file |
| 401 | Unauthorized or incorrect credentials |
| 403 | Forbidden access |
| 409 | Duplicate email |
| 413 | File size exceeds the limit |
| 429 | Too many login attempts |
| 500 | Internal server error |

## Running the Project

To start the application:

```bash
npm start
```

To create the admin account:

```bash
node seedAdmin.js
```

The application can then be tested using Thunder Client with the endpoints listed above.

## Conclusion

The Student Profile & Secure Account Management System demonstrates the implementation of a secure REST API using Node.js, Express.js, and MongoDB. It includes student registration, authentication, profile management, image uploading, email notifications, and role-based admin functionality.

The project also demonstrates important backend development concepts such as MVC architecture, middleware, password hashing, JWT authentication, input validation, and API testing.