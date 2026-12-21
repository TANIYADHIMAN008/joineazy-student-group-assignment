
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { query } = require('../db');
const { auth } = require('../middleware');

// Generate JWT token
const sign = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      name: user.name,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Return only public user information
const pub = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// =====================================
// STUDENT / PROFESSOR REGISTRATION
// =====================================

router.post('/register', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = 'student',
      adminCode,
    } = req.body || {};

    // 1. Validate input types
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {
      return res.status(400).json({
        error: 'Please provide valid name, email and password.',
      });
    }

    // 2. Clean input
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    // 3. Validate required fields
    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({
        error: 'Name, email and password are required.',
      });
    }

    // 4. Validate name
    if (cleanName.length > 100) {
      return res.status(400).json({
        error: 'Name cannot exceed 100 characters.',
      });
    }

    // 5. Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        error: 'Please enter a valid email address.',
      });
    }

    // 6. Validate password
    if (password.length < 6) {
      return res.status(400).json({
        error: 'Password must contain at least 6 characters.',
      });
    }

    // 7. Validate user role
    if (!['student', 'admin'].includes(role)) {
      return res.status(400).json({
        error: 'Invalid role selected.',
      });
    }

    // 8. Protect professor registration
    if (role === 'admin') {
      if (
        !process.env.ADMIN_SIGNUP_CODE ||
        typeof adminCode !== 'string' ||
        adminCode !== process.env.ADMIN_SIGNUP_CODE
      ) {
        return res.status(403).json({
          error: 'Invalid professor access code.',
        });
      }
    }

    // 9. Check whether email already exists
    const existingUser = await query(
      'SELECT id FROM users WHERE email = $1',
      [cleanEmail]
    );

    if (existingUser.rowCount > 0) {
      return res.status(409).json({
        error: 'Email already registered.',
      });
    }

    // 10. Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 12);

    // 11. Create user in PostgreSQL
    const { rows } = await query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role`,
      [cleanName, cleanEmail, hashedPassword, role]
    );

    const user = rows[0];

    // 12. Generate JWT
    const token = sign(user);

    // 13. Return response
    return res.status(201).json({
      message: 'Registration successful.',
      token,
      user: pub(user),
    });

  } catch (error) {
    console.error('Registration error:', error);

    // Handle duplicate email race condition
    if (error.code === '23505') {
      return res.status(409).json({
        error: 'Email already registered.',
      });
    }

    return res.status(500).json({
      error: 'Registration failed. Please try again.',
    });
  }
});

// =====================================
// USER LOGIN
// =====================================

router.post('/login', async (req, res) => {
  try {
    const {
      email = '',
      password = '',
    } = req.body || {};

    // 1. Validate input
    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        error: 'Email and password are required.',
      });
    }

    // 2. Normalize email
    const cleanEmail = email.trim().toLowerCase();

    // 3. Find user in database
    const { rows } = await query(
      'SELECT * FROM users WHERE email = $1',
      [cleanEmail]
    );

    const user = rows[0];

    // 4. Verify password
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({
        error: 'Invalid email or password.',
      });
    }

    // 5. Generate JWT
    const token = sign(user);

    // 6. Return login response
    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: pub(user),
    });

  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      error: 'Login failed. Please try again.',
    });
  }
});

// =====================================
// GET CURRENT LOGGED-IN USER
// =====================================

router.get('/me', auth, async (req, res) => {
  try {
    // Get user ID from verified JWT
    const { rows } = await query(
      'SELECT id, name, email, role FROM users WHERE id = $1',
      [req.user.id]
    );

    const user = rows[0];

    if (!user) {
      return res.status(401).json({
        error: 'User not found. Please log in again.',
      });
    }

    return res.status(200).json({
      user: pub(user),
    });

  } catch (error) {
    console.error('Current user error:', error);

    return res.status(500).json({
      error: 'Unable to fetch user information.',
    });
  }
});

module.exports = router;
