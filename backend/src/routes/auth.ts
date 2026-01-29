import { Router, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { auth } from '../middleware/auth';
import { AuthRequest } from '../types';

const router = Router();

// Initial setup - create first admin user
router.post('/setup', async (req, res: Response) => {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      return res.status(400).json({ error: 'Admin already setup. Please login.' });
    }

    const { name, pin, parlourName, phone, email } = req.body;

    if (!name || !pin) {
      return res.status(400).json({ error: 'Name and PIN are required' });
    }

    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      return res.status(400).json({ error: 'PIN must be exactly 4 digits' });
    }

    const user = new User({
      name,
      pin,
      email,
      role: 'admin',
      settings: {
        parlourName: parlourName || 'My Beauty Parlour',
        phone,
        currency: '₹'
      }
    });

    await user.save();

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET!,
      { expiresIn: '30d' }
    );

    return res.status(201).json({
      message: 'Admin setup successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        settings: user.settings
      }
    });
  } catch (error) {
    console.error('Setup error:', error);
    return res.status(500).json({ error: 'Setup failed. Please try again.' });
  }
});

// Login with PIN
router.post('/login', async (req, res: Response) => {
  try {
    const { pin } = req.body;

    if (!pin) {
      return res.status(400).json({ error: 'PIN is required' });
    }

    // Find all users and try to match PIN
    const users = await User.find({ isActive: true });
    
    let matchedUser = null;
    for (const user of users) {
      const isMatch = await user.comparePin(pin);
      if (isMatch) {
        matchedUser = user;
        break;
      }
    }

    if (!matchedUser) {
      return res.status(401).json({ error: 'Invalid PIN' });
    }

    // Update last login
    matchedUser.lastLogin = new Date();
    await matchedUser.save();

    const token = jwt.sign(
      { userId: matchedUser._id },
      process.env.JWT_SECRET!,
      { expiresIn: '30d' }
    );

    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: matchedUser._id,
        name: matchedUser.name,
        role: matchedUser.role,
        settings: matchedUser.settings
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// Check if setup is needed
router.get('/check', async (_req, res: Response) => {
  try {
    const admin = await User.findOne({ role: 'admin' });
    return res.json({ setupRequired: !admin });
  } catch (error) {
    console.error('Check error:', error);
    return res.status(500).json({ error: 'Could not check status' });
  }
});

// Get current user info
router.get('/me', auth, async (req: AuthRequest, res: Response) => {
  try {
    return res.json({ user: req.user });
  } catch (error) {
    console.error('Get user error:', error);
    return res.status(500).json({ error: 'Could not get user info' });
  }
});

// Update user settings
router.patch('/settings', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { parlourName, phone, address, currency } = req.body;
    const user = await User.findById(req.user?._id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (parlourName) user.settings.parlourName = parlourName;
    if (phone) user.settings.phone = phone;
    if (address) user.settings.address = address;
    if (currency) user.settings.currency = currency;

    await user.save();

    return res.json({
      message: 'Settings updated',
      settings: user.settings
    });
  } catch (error) {
    console.error('Update settings error:', error);
    return res.status(500).json({ error: 'Could not update settings' });
  }
});

// Change PIN
router.post('/change-pin', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { currentPin, newPin } = req.body;
    
    if (!currentPin || !newPin) {
      return res.status(400).json({ error: 'Current and new PIN are required' });
    }

    if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      return res.status(400).json({ error: 'New PIN must be exactly 4 digits' });
    }

    const user = await User.findById(req.user?._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isMatch = await user.comparePin(currentPin);
    if (!isMatch) {
      return res.status(401).json({ error: 'Current PIN is incorrect' });
    }

    user.pin = newPin;
    await user.save();

    return res.json({ message: 'PIN changed successfully' });
  } catch (error) {
    console.error('Change PIN error:', error);
    return res.status(500).json({ error: 'Could not change PIN' });
  }
});

export default router;
