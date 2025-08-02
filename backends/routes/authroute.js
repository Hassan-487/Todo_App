const express = require('express');
const { signup, login } = require('../controllers/auth');
const authMiddleware = require('../middleware/Middleware.js');
const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/dashboard', authMiddleware, (req, res) => {
    res.json({ message: 'Protected Dashboard', user: req.user });
});

module.exports = router;
