
const express = require("express");
const router = express.Router();
const Todo = require("../models/Todo");
const verifyToken = require("../middleware/Middleware");
const mongoose = require("mongoose");
const ObjectId = mongoose.Types.ObjectId;

// router.get("/active", verifyToken, async (req, res) => {
//   const page = parseInt(req.query.page) || 1;
//   const limit = parseInt(req.query.limit) || 4;
//   const skip = (page - 1) * limit;
//   const search = req.query.search?.trim() || "";

//   const filter = {
//     user: req.userId,
//     completed: false,
//     ...(search && { title: { $regex: new RegExp(search, "i") } }),
//   };

//   try {
//     const todos = await Todo.find(filter)
//       .sort({ createdAt: -1 })
//       .skip(skip)
//       .limit(limit);

//     const total = await Todo.countDocuments(filter);

//     res.json({ todos, total });
//   } catch (err) {
//     res.status(500).json({ message: "Failed to fetch active todos" });
//   }
// });



router.get("/active", verifyToken, async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 4;
  const skip = (page - 1) * limit;
  const search = req.query.search?.trim() || "";

  const filter = {
    user: new ObjectId(req.userId),
    completed: false,
    ...(search && { title: { $regex: new RegExp(search, "i") } }),
  };
  console.log("Match Filter:", filter);
  try {
    const result = await Todo.aggregate([
      { $match: filter },
      {
        $facet: {
          todos: [
            { $sort: { createdAt: -1 } },
            { $skip: skip },
            { $limit: limit },
          ],
          total: [{ $count: "count" }]
        }
      }
    ]);

     const todos = result[0].todos;
     const total = result[0].total[0]?.count || 0;

    res.json({ todos, total });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch active todos" });
  }
});

// router.get("/completed", verifyToken, async (req, res) => {
//   const page = parseInt(req.query.page) || 1;
//   const limit = parseInt(req.query.limit) || 4;
//   const skip = (page - 1) * limit;
//   const search = req.query.search?.trim() || "";

//   const filter = {
//     user: req.userId,
//     completed: true,
//     ...(search && { title: { $regex: new RegExp(search, "i") } }),
//   };

//   try {
//     const todos = await Todo.find(filter)
//       .sort({ createdAt: -1 })
//       .skip(skip)
//       .limit(limit);

//     const total = await Todo.countDocuments(filter);

//     res.json({ todos, total });
//   } catch (err) {
//     res.status(500).json({ message: "Failed to fetch completed todos" });
//   }
// });
router.get("/completed", verifyToken, async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 4;
  const skip = (page - 1) * limit;
  const search = req.query.search?.trim() || "";

  const filter = {
    user: new ObjectId(req.userId),
    completed: true,
    ...(search && { title: { $regex: new RegExp(search, "i") } }),
  };
  console.log("Match Filter:", filter);
  try {
    const result = await Todo.aggregate([
      { $match: filter },
      {
        $facet: {
          todos: [
            { $sort: { createdAt: -1 } },
            { $skip: skip },
            { $limit: limit },
          ],
          total: [{ $count: "count" }]
        }
      }
    ]);

     const todos = result[0].todos;
     const total = result[0].total[0]?.count || 0;

    res.json({ todos, total });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch active todos" });
  }
});

router.post("/", verifyToken, async (req, res) => {
  try {
    const { title, priority } = req.body;
    const newTodo = new Todo({ title, priority, user: req.userId });
    await newTodo.save();
    res.status(201).json(newTodo);
  } catch (err) {
    res.status(400).json({ message: "Error creating todo", error: err.message });
  }
});


router.delete("/:id", verifyToken, async (req, res) => {
  try {
    await Todo.deleteOne({ _id: req.params.id, user: req.userId });
    res.json({ message: "Todo deleted" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting todo" });
  }
});


router.put("/:id", verifyToken, async (req, res) => {
  try {
    const updated = await Todo.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: "Error updating todo" });
  }
});



router.get("/stats", verifyToken, async (req, res) => {
  try {
    const userId = req.userId;

    const total = await Todo.countDocuments({ user: userId });
    const completed = await Todo.countDocuments({ user: userId, completed: true });
    const active = total - completed;

    res.json({ total, completed, active });
  } catch (error) {
    res.status(500).json({ error: "Failed to get stats" });
  }
});


module.exports = router;
