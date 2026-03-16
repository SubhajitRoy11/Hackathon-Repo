const router = require('express').Router();
const jwt    = require('jsonwebtoken');
const User   = require('../models/User');

// Helper — generate JWT token with user ID inside it
// expiresIn: '7d' means token lasts 7 days — user stays logged in
const genToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/register
// Creates a new user account
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, department } = req.body;

    // Check duplicate email
    if (await User.findOne({ email }))
      return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({ name, email, password, role, department });

    // Return user info + token so they're logged in immediately after register
    res.status(201).json({
      _id: user._id, name: user.name, email: user.email,
      role: user.role, department: user.department,
      token: genToken(user._id)
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/auth/login
// Verifies credentials and returns a JWT token
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(400).json({ message: 'Invalid email or password' });

    // Return same shape as register so frontend handles both the same way
    res.json({
      _id: user._id, name: user.name, email: user.email,
      role: user.role, department: user.department,
      token: genToken(user._id)
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
