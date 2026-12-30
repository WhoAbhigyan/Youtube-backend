# TubeVideo

**A full-stack video-sharing platform inspired by YouTube, built with React, Node.js, Express, and MongoDB.**

🌐 **Live Website:** https://youtube-backend-pink-six.vercel.app

---

## About the Project

TubeVideo is a full-stack video-sharing application that allows users to create accounts, upload videos, explore content, manage their channels, and interact with a video-sharing platform.

The project focuses on building a scalable backend architecture while providing a functional frontend experience. It implements authentication, database relationships, media uploads, REST APIs, and production deployment.

The goal is not just to build a video-sharing interface, but to understand how real-world applications manage authentication, data, media storage, API communication, and backend business logic.

The project is also evolving beyond traditional video sharing, with a **YouTube-style live streaming feature currently under development**. This includes building the backend infrastructure for creating and scheduling live streams, managing stream states, tracking viewers, and enabling interactions such as likes. The long-term goal is to integrate real-time broadcasting capabilities and bring a more complete live streaming experience to TubeVideo.

## Tech Stack

### Frontend
- **React 19** – Component-based user interface.
- **Vite** – Frontend development and build tooling.
- **React Router** – Client-side routing and navigation.
- **Axios** – HTTP requests and backend communication.
- **CSS** – Application styling.

### Backend
- **Node.js** – JavaScript runtime.
- **Express.js** – REST API development.
- **MongoDB** – NoSQL database.
- **Mongoose** – Database modelling and interaction.
- **JWT** – Authentication and token management.
- **bcrypt** – Password hashing.
- **Multer** – Handling multipart file uploads.
- **Cloudinary** – Video and image storage.
- **Nodemailer** – Email delivery.

### Deployment and Infrastructure
- **Vercel** – Frontend hosting.
- **Render** – Backend hosting.
- **MongoDB Atlas** – Cloud database.
- **Cloudinary** – Cloud-based media storage.
- **GitHub** – Version control and source code management.

---

## Features

### 1. Authentication and User Management
- User registration and login.
- Email verification using OTP.
- Secure password hashing with bcrypt.
- JWT-based authentication.
- Access token and refresh token management.
- HTTP-only authentication cookies.
- User logout.
- Change current password.
- Fetch authenticated user details.
- Update account information.
- Update avatar and cover images.

### 2. Video Management
- Upload videos and thumbnails.
- Store media files using Cloudinary.
- Create and manage video metadata.
- Fetch individual videos.
- Update video information.
- Delete uploaded videos.
- Toggle video publishing status.
- Maintain video views and ownership information.

### 3. Video Feed
- Paginated video feed.
- Fetch videos using page and limit query parameters.
- Retrieve videos from the backend through REST APIs.

### 4. Channel Management
- User channel profiles.
- Channel information and profile images.
- Subscriber count.
- Number of channels subscribed to.
- Subscription status.

### 5. User Interaction
- Like and manage videos.
- Subscription management.
- Watch history.
- Playlist management.
- Community-related functionality.

### 6. Dashboard and User Experience
- User dashboard.
- Video upload interface.
- Profile and channel pages.
- Liked videos.
- Watch history.
- Playlists and playlist details.
- Subscriptions.
- Video watching interface.

---

## Project Architecture

TubeVideo follows a frontend-backend architecture where the React application communicates with the Express REST API.

```text
TubeVideo/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── package.json
│   └── vercel.json
│
├── src/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middlewares/
│   ├── db/
│   ├── utils/
│   ├── constants.js
│   └── index.js
│
├── public/
├── package.json
└── README.md
```

### Backend Architecture

The backend follows a modular MVC-inspired structure:

| Directory | Responsibility |
|---|---|
| `controllers/` | Handles requests and business logic. |
| `models/` | Defines MongoDB schemas using Mongoose. |
| `routes/` | Defines API endpoints. |
| `middlewares/` | Authentication, file uploads, and request handling. |
| `utils/` | Reusable utilities and helper functions. |
| `db/` | Database connection configuration. |

The backend also uses reusable utilities such as `asyncHandler`, `ApiError`, and `ApiResponse` to maintain consistent request handling and API responses.

---

## Authentication Flow

TubeVideo uses JWT-based authentication with access tokens and refresh tokens.

1. A user submits their login credentials.
2. The backend validates the credentials.
3. Access and refresh tokens are generated.
4. The refresh token is stored in the database.
5. Both tokens are sent using HTTP-only cookies.
6. Protected routes use authentication middleware to validate the access token.
7. Refresh token functionality allows the application to issue new tokens when necessary.

Production cookies are configured for secure cross-site communication between the Vercel frontend and Render backend.

---

## API Overview

The backend API uses the following base URL:

`https://tubevideo-backend.onrender.com/api/v1`

### User APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/users/register` | Register a new user. |
| POST | `/users/login` | Authenticate a user. |
| POST | `/users/logout` | Log out the current user. |
| POST | `/users/refresh-token` | Refresh authentication tokens. |
| GET | `/users/get-currentUser` | Fetch the authenticated user. |
| PATCH | `/users/change-password` | Change password. |

### Video APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/video/upload` | Upload a video. |
| GET | `/video/feed` | Fetch paginated video feed. |
| GET | `/video/allVideos` | Fetch all videos. |
| GET | `/video/:videoId` | Fetch a video by ID. |
| PATCH | `/video/:videoId` | Update video details. |
| DELETE | `/video/:videoId` | Delete a video. |
| PATCH | `/video/toggle-publish/:videoId` | Toggle publishing status. |

**Note:** Protected endpoints require valid authentication. The exact access requirements depend on the route configuration.

---

## Getting Started

Follow these instructions to run TubeVideo locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account or local MongoDB installation
- Cloudinary account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/WhoAbhigyan/Youtube-backend
cd TubeVideo
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file in the project root.

```env
PORT=8000

MONGODB_URI=your_mongodb_connection_string
DB_NAME=videotube

CORS_ORIGIN=http://localhost:5173

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=your_access_token_expiry

REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=your_refresh_token_expiry

NODE_ENV=development
```

Add your Cloudinary and email configuration variables using the names expected by your backend configuration.

Never commit your `.env` file or expose private credentials.

### 4. Start the Backend

```bash
npm run dev
```

The backend should now be available at:

`http://localhost:8000`

### 5. Configure the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

### 6. Start the Frontend

```bash
npm run dev
```

Vite will provide a local development URL, usually:

`http://localhost:5173`

---

## Deployment

TubeVideo is deployed using separate frontend and backend hosting services.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Media Storage | Cloudinary |
| Source Code | GitHub |

The frontend communicates with the deployed backend through the `VITE_API_URL` environment variable.

The backend uses `CORS_ORIGIN` to allow requests from the deployed frontend.

---

## Roadmap

The project is actively evolving. The following features are planned or under development.

### Currently Under Development: Live Streaming

The next major addition is a YouTube-style live streaming system.

Planned capabilities:

- Create live streams.
- Generate unique and secure stream keys.
- Schedule upcoming live streams.
- Reschedule existing broadcasts.
- Start and end live streams.
- Display currently active live streams.
- Display scheduled live streams.
- Paginated live stream listings.
- Retrieve individual live stream details.
- Like live streams.
- Track total views and peak concurrent viewers.
- Track stream duration.

**Current implementation progress:**

The backend foundation for livestream management has been developed locally, including stream creation, scheduling, starting, ending, retrieving live streams, retrieving scheduled streams, and a separate live stream like model.

Actual video broadcasting infrastructure and real-time viewer delivery are still future work. The current start/end API simulates stream state transitions rather than receiving a real RTMP broadcast.

### Future Enhancements

- Real-time live streaming using RTMP and a media server.
- Live chat during broadcasts.
- Real-time viewer count updates.
- Redis caching and session-related optimizations.
- Improved feed recommendations.
- Notifications and subscriptions.
- More robust error handling and production monitoring.
- Automated backend testing.

---

## Learning Objectives

This project is also an ongoing backend engineering learning experience.

Some of the core concepts explored include:

- REST API design.
- MVC-inspired backend architecture.
- MongoDB schema design and relationships.
- JWT authentication and authorization.
- Refresh token rotation.
- HTTP-only cookies and CORS.
- File uploads and cloud media storage.
- MongoDB aggregation pipelines.
- Pagination and database queries.
- Express middleware.
- Production deployment and environment configuration.
- Building features incrementally and testing APIs with Postman.

---

## Project Status

<mark>Actively Developed</mark>

The core video-sharing application is deployed and accessible online. New backend features, including live streaming, are being developed incrementally.

**Live Demo:** https://youtube-backend-pink-six.vercel.app

---

## Author

**Abhigyan Raj**

GitHub: https://github.com/WhoAbhigyan

LinkedIn: https://www.linkedin.com/in/abhigyan-raj-270b5b384/

---

*Built to learn, experiment, and understand how real-world video-sharing platforms work under the hood.*
