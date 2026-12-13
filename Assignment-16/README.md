
# Student Registration & Secure Account Recovery System

## Project Overview

The Student Registration & Secure Account Recovery System is a REST API developed using Node.js, Express.js, and MongoDB. It allows students to register accounts, verify their email addresses, log in securely, and recover their accounts through password reset functionality.

The system uses bcrypt for password hashing, Cloudinary for profile picture storage, and Nodemailer for sending email verification and password reset emails.

## Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- bcryptjs
- Crypto
- Multer
- Cloudinary
- Nodemailer
- dotenv
- Thunder Client

## Project Features

### 1. Student Registration

- Students can register using their name, email, password, and profile picture.
- Email addresses must be valid and unique.
- Passwords must contain at least 8 characters.
- Passwords are hashed using bcryptjs before being stored.
- A profile picture is required during registration.
- Profile pictures are uploaded to Cloudinary.
- A secure email verification token is generated after registration.
- An email verification link is sent to the registered email address.

### 2. Email Verification

- Students receive an email containing a verification link.
- Verification tokens are generated using Node.js Crypto.
- Tokens are hashed using SHA-256 before being stored in the database.
- Verification tokens expire after 15 minutes.
- Students can verify their email addresses through the verification link.
- The verification token is cleared after successful verification.

### 3. Student Login

- Students can log in using their email and password.
- Passwords are verified using bcryptjs.
- Only students with verified email addresses can log in.
- Passwords are never returned in API responses.
- Successful login returns the student's account information.

### 4. Forgot Password

- Students can request a password reset using their registered email address.
- A secure password reset token is generated.
- The token is hashed before being stored in MongoDB.
- A password reset link is sent through email.
- Reset tokens have an expiration time.
- The API uses a generic response to avoid revealing whether an email address is registered.

### 5. Reset Password

- Students can reset their passwords using the password reset link.
- The reset token is validated before allowing a password change.
- Expired or invalid tokens are rejected.
- New passwords must contain at least 8 characters.
- New passwords are hashed using bcryptjs before being stored.
- The reset token is cleared after a successful password reset.

### 6. Profile Picture Management

- Students must upload a profile picture during registration.
- Profile pictures are uploaded using Multer and Cloudinary.
- Uploaded images are stored in Cloudinary.
- Profile picture URLs are saved in MongoDB.

### 7. Security Features

- Password hashing using bcryptjs.
- Secure random token generation using Node.js Crypto.
- SHA-256 hashing of verification and reset tokens.
- Email verification before login.
- Verification and reset token expiration.
- Input validation.
- File upload restrictions.
- Environment variables for sensitive credentials.
- Passwords and sensitive tokens are not returned in API responses.

### 8. Email Notifications

- Nodemailer is used to send emails.
- Verification emails are sent after student registration.
- Password reset emails are sent when students request account recovery.
- Emails contain the relevant verification or password reset link.

## Project Structure

```text
Assignment-16/
│
├── config/
│   ├── db.js
│   ├── cloudinary.js
│   └── mailer.js
│
├── controllers/
│   └── authController.js
│
├── middleware/
│   └── uploadMiddleware.js
│
├── models/
│   └── user.js
│
├── routes/
│   └── authRoutes.js
│
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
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
PORT=3000

MONGODB_URI=your_mongodb_connection_string

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_email_app_password
MAIL_FROM=your_email@gmail.com

APP_BASE_URL=http://localhost:3000
```

Replace the example values with your actual credentials.

**Important:** Never upload your `.env` file or expose your passwords, API keys, or other private credentials on GitHub.

### Step 3: Connect MongoDB Atlas

- Create a MongoDB Atlas account.
- Create a database cluster.
- Create a Database Access user.
- Configure Network Access.
- Copy the MongoDB connection string.
- Add the connection string to `MONGODB_URI` in your `.env` file.

### Step 4: Configure Cloudinary

- Create a Cloudinary account.
- Open the Cloudinary Dashboard.
- Copy your Cloud Name.
- Copy your API Key.
- Copy your API Secret.
- Add these values to the `.env` file.

Cloudinary is used to store uploaded student profile pictures.

### Step 5: Configure Nodemailer

- Configure an email account for SMTP.
- Obtain the required SMTP credentials or Google App Password.
- Add the SMTP details to the `.env` file.
- Use an accessible email account to receive verification and password reset emails.

### Step 6: Start the Server

Run:

```bash
node server.js
```

If the configuration is correct, MongoDB will connect successfully and the server will start.

The server will run at:

```text
http://localhost:3000
```

## API Endpoints

### Authentication Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new student |
| GET | `/api/auth/verify/:token` | Verify student email |
| POST | `/api/auth/login` | Login student |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password/:token` | Reset student password |

## Testing with Thunder Client

Thunder Client was used to test the REST API endpoints directly inside Visual Studio Code.

The following tests were performed:

- Successful student registration.
- Uploading a profile picture during registration.
- Duplicate email registration.
- Password validation.
- Email verification through the verification link.
- Successful login after email verification.
- Preventing login before email verification.
- Incorrect password validation.
- Forgot password request.
- Receiving password reset emails.
- Successful password reset.
- Rejecting invalid reset tokens.
- Rejecting expired verification or reset tokens.

### Registration

Method: POST

Endpoint:

```text
http://localhost:3000/api/auth/register
```

Body: Form-Data

Fields:
- `name` – Text
- `email` – Text
- `password` – Text
- `profilePicture` – File

### Login

Method: POST

Endpoint:

```text
http://localhost:3000/api/auth/login
```

Body: JSON

```json
{
  "email": "your_email@gmail.com",
  "password": "your_password"
}
```

### Forgot Password

Method: POST

Endpoint:

```text
http://localhost:3000/api/auth/forgot-password
```

Body: JSON

```json
{
  "email": "your_email@gmail.com"
}
```

### Reset Password

Method: POST

Endpoint:

```text
http://localhost:3000/api/auth/reset-password/YOUR_RESET_TOKEN
```

Body: JSON

```json
{
  "newPassword": "NewPassword123"
}
```

## Expected HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Student registered successfully |
| 400 | Invalid input or missing required fields |
| 401 | Unauthorized or incorrect credentials |
| 404 | User or token not found |
| 409 | Duplicate email registration |
| 500 | Internal server error |

## Running the Project

To start the application:

```bash
node server.js
```

The application can then be tested using Thunder Client with the endpoints listed above.

## Conclusion

The Student Registration & Secure Account Recovery System demonstrates the implementation of a secure REST API using Node.js, Express.js, and MongoDB. It includes student registration, email verification, secure login, profile picture uploading, forgot password, and password reset functionality.

The project also demonstrates important backend development concepts such as MVC architecture, middleware, password hashing, secure token generation, database management, email integration, file uploading, and API testing.
