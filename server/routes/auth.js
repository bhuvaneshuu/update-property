const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

// Fixed admin credentials
const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_PASSWORD = 'admin123';

// Admin Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Log received credentials for debugging
    // console.log('Login attempt:', {
    //   received: { username, password },
    //   expected: { username: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    //   matches: {
    //     username: username === ADMIN_EMAIL,
    //     password: password === ADMIN_PASSWORD
    //   }
    // });

    // Simple direct comparison
    if (username === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      // Create token with hardcoded secret for testing
      const token = jwt.sign(
        { 
          username: username,
          isAdmin: true 
        },
        'your-secret-key',  // Hardcoded for testing
        { expiresIn: '1d' }
      );

      // Send success response
      return res.json({
        token,
        user: {
          username: username,
          isAdmin: true
        }
      });
    }

    // Invalid credentials
    return res.status(401).json({ 
      message: 'Invalid credentials' 
    });

  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ 
      message: 'An error occurred during login. Please try again.' 
    });
  }
});

// Middleware to verify admin token
const verifyAdminToken = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'Access denied' });
  }

  try {
    const verified = jwt.verify(token, 'your-secret-key');  // Same hardcoded secret
    if (!verified.isAdmin) {
      return res.status(403).json({ message: 'Admin access required' });
    }
    req.user = verified;
    next();
  } catch (error) {
    res.status(400).json({ message: 'Invalid token' });
  }
};

module.exports = router;
module.exports.verifyAdminToken = verifyAdminToken;