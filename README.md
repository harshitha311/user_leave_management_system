# HCL Internship Project — Leave Management System

A full-stack Leave Management System built with **Next.js**, **MongoDB**, and **Tailwind CSS**. It provides a dual-role interface for employees to request and track leaves, and for admins to manage and oversee attendance across the organization. The system supports multiple client projects — **Telstra**, **Starhub**, and **Measat** — each with their own extended user profiles.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Prerequisites](#prerequisites)
3. [Directory Structure Overview](#directory-structure-overview)
   - [Pages Directory](#pages-directory)
   - [Src Directory](#src-directory)
4. [Installing Dependencies](#installing-dependencies)
5. [Environment Configuration](#environment-configuration)
6. [Setting Up Database Files](#setting-up-database-files)
7. [Data Import Script](#data-import-script)
8. [Running the Application](#running-the-application)
   - [Development Mode](#development-mode)
   - [Production Mode](#production-mode)
9. [Authentication & Middleware](#authentication--middleware)
10. [MongoDB Collections & Models](#mongodb-collections--models)
11. [Key Features](#key-features)
12. [Available Scripts](#available-scripts)

---

## Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Framework  | Next.js 14 (App Router + Pages Router)          |
| Frontend   | React 18, Tailwind CSS 4, Bootstrap 5           |
| Backend    | Next.js API Routes, Express.js                  |
| Database   | MongoDB via Mongoose                            |
| Auth       | JWT (`jsonwebtoken`, `jose`), `bcryptjs`        |
| Utilities  | ExcelJS, csv-parser, js-cookie, dotenv, nodemon |

---

## Prerequisites

Ensure the following are installed and configured:

- **[Node.js](https://nodejs.org/)** (v14 or higher)
- **[MongoDB](https://www.mongodb.com/)** (local instance or cloud via [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- **npm** (bundled with Node.js)

---

## Directory Structure Overview

```
user_leave_management_system/
├── pages/                        # Next.js routing (Pages Router)
│   ├── adminpage.jsx
│   ├── attendanceOverview.jsx
│   ├── userpage.jsx
│   ├── history.jsx
│   ├── api/
│   │   ├── admin/                # Admin API handlers
│   │   └── user/                 # User API handlers
├── public/                       # Static assets
├── src/
│   ├── app/                      # App Router layout & logic
│   ├── components/
│   │   ├── admin/
│   │   ├── user/
│   │   └── common/
│   ├── styles/
│   │   ├── admin/
│   │   ├── user/
│   │   └── common/
│   ├── contexts/                 # Global state providers
│   ├── utils/                    # Shared utility functions
│   └── server/
│       ├── config/
│       │   └── db.js             # MongoDB connection settings
│       ├── models/
│       │   ├── Employee.js       # Employee schema (login credentials + role)
│       │   ├── LeaveRequest.js   # Leave request schema
│       │   └── userprofile.js    # Extended user profile schema (Telstra/Starhub/Measat)
│       ├── database/
│       │   ├── employee.csv              # Core employee credentials & roles
│       │   ├── request.csv               # Leave request seed data
│       │   ├── telstrauserprofiles.csv   # Telstra project user profiles
│       │   ├── starhubuserprofiles.csv   # Starhub project user profiles
│       │   └── measatuserprofiles.csv    # Measat project user profiles
│       └── importData.js         # CSV → MongoDB import script
├── middleware.js                  # JWT-based route protection
├── next.config.js
├── .eslintrc.json
├── jsconfig.json
└── package.json
```

### Pages Directory

Each file maps to an application route:

**Admin Pages**
- `adminpage.jsx` — Dashboard showing leave statistics and employee attendance.
- `attendanceOverview.jsx` — Full attendance management view.

**User Pages**
- `userpage.jsx` — Employee dashboard for submitting and viewing leave requests.
- `history.jsx` — Personal attendance and leave history.

**API Routes**
- `api/admin/` — Handlers for admin operations (approve/reject leaves, view all employees, etc.).
- `api/user/` — Handlers for user operations (submit leave, view balance, etc.).

### Src Directory

**Components & Styles**
- `components/admin/`, `components/user/`, `components/common/` — Role-scoped and shared React components.
- `styles/admin/`, `styles/user/`, `styles/common/` — Corresponding CSS modules.

**App, Contexts & Utilities**
- `app/` — Main application logic and layout (Next.js App Router).
- `contexts/` — React context providers for global state management.
- `utils/` — Common helper functions used across the application.

**Server Directory**
- `config/db.js` — MongoDB connection configuration.
- `models/` — Mongoose models (see [MongoDB Collections & Models](#mongodb-collections--models)).
- `database/` — CSV seed files for all collections (see [Setting Up Database Files](#setting-up-database-files)).
- `importData.js` — Script that seeds all MongoDB collections from CSV files.

---

## Installing Dependencies

1. Clone the repository:

```bash
git clone https://github.com/harshitha311/user_leave_management_system
cd user_leave_management_system
```

2. Install all required packages:

```bash
npm install
```

---

## Environment Configuration

1. Create a `.env` file in the root directory.
2. Add the following variables:

```env
MONGODB_URI=<your_mongodb_connection_string>
JWT_SECRET=<your_jwt_secret>
```

- Replace `<your_mongodb_connection_string>` with your MongoDB URI (e.g. `mongodb://localhost:27017/leavedb` or a MongoDB Atlas connection string).
- Replace `<your_jwt_secret>` with a strong, random secret key used to sign JWT tokens.

---

## Setting Up Database Files

All CSV files live in `src/server/database/`. Update them with real data before running the import script.

### employee.csv

Core credentials used for login and role-based access. All employees must be seeded here before any leave requests or profiles can be linked.

```
SAPID,name,password,role
12345678,John Doe,password123,employee
87654321,Jane Smith,password456,admin
```

| Column   | Description                          |
|----------|--------------------------------------|
| `SAPID`  | Unique 8-digit employee identifier   |
| `name`   | Full name                            |
| `password` | Plain-text or UUID password        |
| `role`   | `user` or `admin`                    |

---

### request.csv

Leave request history seed data. Each request must reference a valid `SAPID` from `employee.csv`.

```
ID,type,from,to,takenOn,SAPID,reason,cancel
1,Full Day,2024-01-01,2024-01-01,2024-01-01,12345678,Personal,0
2,Half Day,2024-01-02,2024-01-02,2024-01-02,87654321,Medical,0
```

| Column    | Description                                                  |
|-----------|--------------------------------------------------------------|
| `ID`      | Unique integer request ID                                    |
| `type`    | `Full Day`, `Half Day`, `RH`, or `Compensatory Off`          |
| `from`    | Leave start date (ISO datetime)                              |
| `to`      | Leave end date (ISO datetime)                                |
| `takenOn` | Date when the request was made                               |
| `SAPID`   | Must match a valid employee `SAPID`                          |
| `reason`  | Reason for leave                                             |
| `cancel`  | `0` = active, `1` = cancelled                                |

---

### telstrauserprofiles.csv

Extended profile data for employees working on the **Telstra** project.

```
sapId,did,name,password,telstraContingentNumber,hclMailId,telstraEmailId,phoneNumber,chapterLead,personalEmailId,teamName,skill,businessArea,dateOfBirth,roleInTelstra,currentAddress,city,pincode,emergencyContactNumber
```

| Column                    | Description                                        |
|---------------------------|----------------------------------------------------|
| `sapId`                   | Must match employee SAPID                          |
| `did`                     | Telstra DID (format: 1 letter + 6 digits, e.g. `A100001`) |
| `telstraContingentNumber` | 6–10 digit contingent number                       |
| `hclMailId`               | Must end with `@hcltech.com`                       |
| `telstraEmailId`          | Must end with `@team.telstra.com`                  |
| `chapterLead`             | Name of the chapter lead                           |
| `roleInTelstra`           | Employee's role in Telstra project                 |
| `emergencyContactNumber`  | 10-digit emergency contact                         |

---

### starhubuserprofiles.csv

Extended profile data for employees working on the **Starhub** project.

```
sapId,name,password,hclMailId,phoneNumber,personalEmailId,teamName,skill,businessArea,dateOfBirth,currentAddress,city,pincode,state,ntId,roleInStarhub,starhubEmailId,starhubEmployeeId,starhubLead
```

| Column              | Description                             |
|---------------------|-----------------------------------------|
| `sapId`             | Must match employee SAPID               |
| `ntId`              | NT (network) ID                         |
| `roleInStarhub`     | Employee's role in Starhub project      |
| `starhubEmailId`    | Starhub email address                   |
| `starhubEmployeeId` | Starhub-specific employee ID            |
| `starhubLead`       | Name of the Starhub lead                |

---

### measatuserprofiles.csv

Extended profile data for employees working on the **Measat** project.

```
sapId,name,password,hclMailId,phoneNumber,personalEmailId,dateOfBirth,currentAddress,city,pincode,state,measatLead,teamName,skill,businessArea,roleInMeasat
```

| Column          | Description                           |
|-----------------|---------------------------------------|
| `sapId`         | Must match employee SAPID             |
| `measatLead`    | Name of the Measat lead               |
| `roleInMeasat`  | Employee's role in Measat project     |

---

## Data Import Script

Once all CSV files are ready, populate MongoDB by running:

```bash
npm run import-data
```

This executes `src/server/importData.js`, which imports data in the following order:

1. **Employees** (`employee.csv`) — must be imported first, as all other records reference SAPID.
2. **Leave Requests** (`request.csv`) — each request is validated against existing employees.
3. **Telstra Profiles** (`telstrauserprofiles.csv`) — inserted into the `UserProfile` collection with `project: "Telstra"`.
4. **Starhub Profiles** (`starhubuserprofiles.csv`) — upserted into `UserProfile` with `project: "Starhub"`.
5. **Measat Profiles** (`measatuserprofiles.csv`) — upserted into `UserProfile` with `project: "Measat"`.

> **Note:** Duplicate SAPIDs are automatically skipped during import. Starhub and Measat profiles use upsert, so re-running the script is safe.

---

## Running the Application

### Development Mode

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The app supports hot-reloading during development.

### Production Mode

1. Build the application:

```bash
npm run build
```

2. Start the production server:

```bash
npm start
```

3. Access the application at [http://localhost:3000](http://localhost:3000).

---

## Authentication & Middleware

The project uses **JWT-based authentication** implemented via `middleware.js` at the root level. It intercepts requests to protected routes and validates the JWT stored in cookies using the `jose` library.

- Tokens are signed with `jsonwebtoken` and stored client-side via `js-cookie`.
- Passwords are stored as-is from CSV; production deployments should hash them using `bcryptjs`.
- The middleware automatically redirects unauthenticated users to the login page.
- Role-based access control ensures admin and user routes are separated.

---

## MongoDB Collections & Models

### `Employee` — `models/Employee.js`

Core authentication collection. Every employee who can log in must have a record here.

| Field    | Type   | Constraints                   |
|----------|--------|-------------------------------|
| `SAPID`  | String | Required, unique, 8 digits    |
| `name`   | String | Required                      |
| `password` | String | Required                    |
| `role`   | String | `user` or `admin`, default `user` |

---

### `LeaveRequest` — `models/LeaveRequest.js`

Stores all leave requests submitted by employees.

| Field     | Type   | Constraints                                        |
|-----------|--------|----------------------------------------------------|
| `ID`      | Number | Required, unique                                   |
| `type`    | String | `Full Day`, `Half Day`, `RH`, `Compensatory Off`   |
| `from`    | Date   | Required                                           |
| `to`      | Date   | Required                                           |
| `takenOn` | Date   | Defaults to current date                           |
| `SAPID`   | String | Required, references `Employee`, must be 8 digits  |
| `reason`  | String | Required                                           |
| `cancel`  | String | `"0"` = active, `"1"` = cancelled                  |

---

### `UserProfile` — `models/userprofile.js`

Extended profile collection shared across all three client projects. The `project` field determines which project-specific fields apply.

| Field        | Type   | Description                                         |
|--------------|--------|-----------------------------------------------------|
| `project`    | String | `Telstra`, `Starhub`, or `Measat` (required)        |
| `sapId`      | String | Required, unique, 8 digits                          |
| `name`       | String | Required                                            |
| `hclMailId`  | String | Must end with `@hcltech.com`                        |
| `phoneNumber` | String | 10 digits                                          |
| `dateOfBirth` | Date  | —                                                   |

**Telstra-specific fields:** `did`, `telstraContingentNumber`, `telstraEmailId`, `chapterLead`, `roleInTelstra`, `emergencyContactNumber`

**Starhub-specific fields:** `ntId`, `roleInStarhub`, `starhubEmailId`, `starhubEmployeeId`, `starhubLead`

**Measat-specific fields:** `measatLead`, `roleInMeasat`

---

## Key Features

**For Employees**
- Submit full-day, half-day, RH, and compensatory-off leave requests.
- View pending, approved, and rejected leave history.
- Check personal attendance records.
- Cancel pending leave requests.

**For Admins**
- Dashboard with organization-wide leave statistics.
- Approve or reject employee leave requests.
- View and manage attendance for all employees.
- Overview of leave trends and summaries.

**Multi-Project Support**
- Separate extended profiles for Telstra, Starhub, and Measat employees.
- Project-specific fields (DID, contingent number, NT ID, etc.) stored in a unified `UserProfile` collection.

**General**
- Role-based access control (employee vs. admin) enforced via JWT middleware.
- Secure authentication with JWT sessions.
- CSV-based data seeding for all collections with duplicate-safe upsert logic.
- Export capabilities via ExcelJS.

---

## Available Scripts

| Command               | Description                                      |
|-----------------------|--------------------------------------------------|
| `npm run dev`         | Start development server with hot-reloading      |
| `npm run build`       | Build the application for production             |
| `npm start`           | Start the production server                      |
| `npm run lint`        | Run ESLint checks                                |
| `npm run import-data` | Import all CSV data into MongoDB                 |