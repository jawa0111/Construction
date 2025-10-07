# Solidcore Construction Backend

A Node.js backend application for construction management with supervisor registration, site management, workforce tracking, and material management.

## Environment Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account or local MongoDB installation
- npm or yarn package manager

### Installation

1. Clone the repository and navigate to the Backend folder
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   - Copy `.env.example` to `.env`
   - Update the values in `.env` with your actual configuration

### Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
MONGODB_URI=your_mongodb_connection_string

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=1d

# Admin Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=your_bcrypt_hashed_password

# Bcrypt Configuration
BCRYPT_ROUNDS=10

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
```

#### Important Security Notes:

1. **JWT_SECRET**: Use a strong, random secret (at least 32 characters) in production
2. **MONGODB_URI**: Replace with your actual MongoDB connection string
3. **ADMIN_PASSWORD_HASH**: This should be a bcrypt hash of your admin password
4. **Never commit your `.env` file** to version control

### Generating Admin Password Hash

To generate a bcrypt hash for the admin password:

```javascript
const bcrypt = require('bcrypt');
const password = 'your_admin_password';
const hash = bcrypt.hashSync(password, 10);
console.log(hash);
```

### Running the Application

Development mode (with nodemon):
```bash
npm start
```

The server will start on the port specified in your `.env` file (default: 3000).

## API Endpoints

### Authentication
- `POST /api/admin/login` - Admin login
- `POST /api/supRegister/login` - Supervisor login

### Supervisor Management
- `POST /api/supRegister` - Register supervisor (Admin only)
- `GET /api/supRegister` - Get all supervisors
- `PUT /api/supRegister/:id` - Update supervisor (Admin only)
- `DELETE /api/supRegister/:id` - Delete supervisor (Admin only)

### Other Modules
- Site Management: `/api/siteRegister`
- Workforce Management: `/api/workforce`
- Material Management: `/api/material`
- Supervisor Assignments: `/api/supassign`

## Project Structure

```
Backend/
├── controllers/          # Business logic
├── models/              # Database models
├── routes/              # API routes
├── config/              # Configuration files
├── .env                 # Environment variables (not in git)
├── .env.example         # Example environment file
├── index.js             # Application entry point
└── package.json         # Dependencies and scripts
```

## Security Features

- JWT authentication
- Bcrypt password hashing
- Environment variable configuration
- Role-based authorization (Admin/Supervisor)
- Input validation and error handling

## Development

The application uses ES6 modules. Make sure your `package.json` includes:
```json
{
  "type": "module"
}
```

## Troubleshooting

1. **Environment Variable Errors**: Ensure all required variables are set in `.env`
2. **Database Connection Issues**: Verify your MongoDB connection string
3. **JWT Token Issues**: Check that JWT_SECRET is properly set and consistent
4. **Permission Errors**: Ensure proper role-based access control in requests