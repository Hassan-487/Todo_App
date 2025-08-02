require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authroutes = require('./routes/authroute');
const authMiddleware = require('./middleware/Middleware.js');
const todoRoutes = require("./routes/TodoRoutes.js");
const app = express();


app.use(cors());
app.use(express.json());
connectDB();
app.use("/todos", todoRoutes);
app.use('/', authroutes);
app.get('/dashboard', authMiddleware, (req, res) => {
    res.json({ message: 'Protected Dashboard', user: req.user });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
