const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { User, Employee } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'hrms_jwt_secret_key_2026';
const JWT_EXPIRES = '8h';

function signToken(user) {
  return jwt.sign(
    { userId: user.UserID, email: user.email, role: user.role, employeeId: user.EmpID },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
}

// Employee self-registration — checks if email exists in Employee table
exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

    // Check if email already has an account
    const existingUser = await User.byEmail(email);
    if (existingUser) return res.status(400).json({ message: 'An account with this email already exists.' });

    // Check if email exists in Employee table (admin must have created the record first)
    const employee = await Employee.findByEmail(email);
    if (!employee) {
      return res.status(403).json({ message: 'Registration failed. You do not have permission from the administrator. Please contact the administrator.' });
    }

    // Create user account with role 'Employee', linked to the Employee record
    const hash = await bcrypt.hash(password, 10);
    const ansHash = req.body.secretAnswer ? await bcrypt.hash(String(req.body.secretAnswer).toLowerCase(), 10) : null;
    await User.create({
      email,
      Password: hash,
      role: 'Employee',
      SecretQuestion: req.body.secretQuestion || null,
      SecretAnswer: ansHash,
      EmpID: employee.EmpID,
    });

    res.json({ message: 'Registration successful. You have received permission from the administrator.' });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

// Login with email and password
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const cleanEmail = email.toLowerCase().trim();

    // Auto-create admin in DB if these exact credentials are used (no prior registration needed)
    if (cleanEmail === 'admin@gmail.com' && password === 'admin123') {
      const existing = await User.byEmail(cleanEmail);
      if (!existing) {
        const hash = await bcrypt.hash(password, 10);
        await pool.query(
          'INSERT INTO Users (email,Password,role) VALUES (?,?,?)',
          [cleanEmail, hash, 'Admin']
        );
      }
      const user = await User.byEmail(cleanEmail);
      const token = signToken(user);
      return res.json({
        message: 'Login successful',
        token,
        user: { userId: user.UserID, email: cleanEmail, role: 'Admin', employeeId: null },
      });
    }

    const user = await User.byEmail(cleanEmail);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.Password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const token = signToken(user);
    res.json({
      message: 'Login successful',
      token,
      user: { userId: user.UserID, email: user.email, role: user.role, employeeId: user.EmpID },
    });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

// Logout (client-side — just remove token)
exports.logout = (req, res) => {
  res.json({ message: 'Logged out' });
};

// Get current user from JWT token
exports.me = (req, res) => {
  if (req.user) return res.json({ user: req.user });
  res.status(401).json({ user: null });
};

// Get secret question by email
exports.getSecretQuestion = async (req, res) => {
  const user = await User.byEmail(req.params.email);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (!user.SecretQuestion) return res.status(400).json({ message: 'No secret question set. Please contact administrator.' });
  res.json({ secretQuestion: user.SecretQuestion });
};

// Reset password with secret answer
exports.resetPassword = async (req, res) => {
  try {
    const { email, secretAnswer, newPassword } = req.body;
    const user = await User.byEmail(email);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (!user.SecretAnswer) return res.status(400).json({ message: 'Password reset not available for this account.' });
    const ok = await bcrypt.compare(String(secretAnswer).toLowerCase(), user.SecretAnswer);
    if (!ok) return res.status(401).json({ message: 'Secret answer is incorrect' });
    const hash = await bcrypt.hash(newPassword, 10);
    await User.updatePassword(user.UserID, hash);
    res.json({ message: 'Password reset successful' });
  } catch (e) { res.status(500).json({ message: e.message }); }
};