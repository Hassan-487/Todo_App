const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/model');

const isValidEmail = (email) => {
    const emailreg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    return emailreg.test(email);
};

exports.signup = async (req, res) => {
    try {
        let { email, password } = req.body;
        if (!email && !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        } else if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        } else if (!password) {
            return res.status(400).json({ message: 'Password is required' });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({ message: 'Invalid email format' });
        }

      
        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters long' });
        }
        email = email.toLowerCase();
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

    
        const hashedPassword = await bcrypt.hash(password, 10);
        await User.create({ email, password: hashedPassword });

        res.status(201).json({ message: 'Signup successful' });
    } catch (err) {
        res.status(500).json({ message: 'Server error during signup' });
    }
};

exports.login = async (req, res) => {
    try {
        let { email, password } = req.body;
        if (!email && !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        } else if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        } else if (!password) {
            return res.status(400).json({ message: 'Password is required' });
        }
        if (!isValidEmail(email)) {
            return res.status(400).json({ message: 'Invalid email format' });
        }
        email = email.toLowerCase();
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Incorrect password' });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.status(200).json({ token, message: 'Login successful' });
    } catch (err) {
        res.status(500).json({ message: 'Server error during login' });
    }
};
