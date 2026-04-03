# Finance Data Processing and Access Control Backend

This is a Node.js/Express backend that handles finance data processing with role-based access control (RBAC). It uses SQLite for lightweight, file-based persistence, making it highly portable.

## Features
- **User and Role Management**: 4 roles (`VIEWER`, `ANALYST`, `MANAGER`, `ADMIN`) with varying permissions.
- **Financial Records Management**: CRUD operations, filtering by category, date, and type.
- **Dashboard APIs**: Aggregated summaries, including total income, total expenses, net balance, category totals, and recent activity.
- **Access Control (RBAC)**: Secure routes enforced via middleware.
- **Validation**: Strict input validation using `Zod`.
- **Error Handling**: Centralized error middleware formats errors nicely.
- **Data Persistence**: Uses `sqlite3` to store data permanently in `finance.sqlite`.

## Roles & Permissions
1. **VIEWER**: Can only view dashboard summaries (`GET /api/dashboard/summary`).
2. **ANALYST**: Can view records (`GET /api/records`) and dashboard summaries.
3. **MANAGER**: Can view, create, update, and delete financial records. Can view dashboard summaries. Cannot manage users.
4. **ADMIN**: Full access. Can do everything a manager can, plus manage users (create, update roles, deactivate, delete).

## Installation & Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the server (development mode with nodemon):
   ```bash
   npm run dev
   ```
   Or standard start:
   ```bash
   npm start
   ```

3. The server runs on `http://localhost:5000` by default. Upon starting for the first time, it will automatically initialize the database schema and create a default admin user:
   - **Username**: `admin`
   - **Password**: `admin123`

## Assumptions & Trade-offs
- **Authentication**: JWT is used for stateless authentication.
- **Date Format**: Dates are stored as ISO 8601 strings since SQLite doesn't have a native date type.
- **Database**: SQLite was chosen for zero-configuration, simple local setup. A wrapper uses standard Promises to utilize `async/await` cleanly without bringing in heavier ORMs like Prisma/Sequelize.
- **Soft Deletes**: Implemented for users (`is_active` boolean field). Disabled users cannot log in.

## API Endpoints

### Auth Endpoints
- `POST /api/auth/register` - Create a new user (Anyone can register)
- `POST /api/auth/login` - Authenticate, returns a JWT token

### User Management Endpoints (Admin Only)
Requires Header: `Authorization: Bearer <token>`
- `GET /api/users` - List all users
- `GET /api/users/:id` - Get specific user
- `PUT /api/users/:id` - Update user role or active status
- `DELETE /api/users/:id` - Delete a user

### Records Endpoints
Requires Header: `Authorization: Bearer <token>`
- `GET /api/records` - List records. Supports query params: `type`, `category`, `startDate`, `endDate`, `limit`, `offset` (Analyst, Manager, Admin).
- `GET /api/records/:id` - Get record details.
- `POST /api/records` - Create a record (Manager, Admin).
- `PUT /api/records/:id` - Update a record (Manager, Admin).
- `DELETE /api/records/:id` - Delete a record (Manager, Admin).

### Dashboard Endpoints
Requires Header: `Authorization: Bearer <token>`
- `GET /api/dashboard/summary` - Get aggregated stats (Viewer, Analyst, Manager, Admin)
