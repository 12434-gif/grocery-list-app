const dns = require("dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Atlas Connected");
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error);
  });

// Grocery Schema
const grocerySchema = new mongoose.Schema({
  name: String,
  quantity: Number,
  category: String,

  // NEW FIELDS
  price: Number,
  purchaseDate: String,
  purchasedBy: String,

  purchased: Boolean
});

const Grocery = mongoose.model("Grocery", grocerySchema);

// Home Route
app.get("/", (req, res) => {
  res.send("Grocery List App Backend is Running");
});

// Get All Groceries
app.get("/groceries", async (req, res, next) => {
  try {
    const groceries = await Grocery.find();
    res.json(groceries);
  } catch (error) {
    next(error);
  }
});

// Add Grocery
app.post("/groceries", async (req, res, next) => {
  try {
    const grocery = new Grocery(req.body);
    await grocery.save();

    res.status(201).json(grocery);
  } catch (error) {
    next(error);
  }
});

// Update Grocery
const updateGrocery = async (req, res, next) => {
  try {
    const grocery = await Grocery.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!grocery) {
      return res.status(404).json({
        message: "Grocery not found"
      });
    }

    res.json(grocery);
  } catch (error) {
    next(error);
  }
};

app.put("/groceries/:id", updateGrocery);
app.patch("/groceries/:id", updateGrocery);

// Delete Grocery
app.delete("/groceries/:id", async (req, res, next) => {
  try {
    const grocery = await Grocery.findByIdAndDelete(req.params.id);

    if (!grocery) {
      return res.status(404).json({
        message: "Grocery not found"
      });
    }

    res.json({
      message: "Item deleted"
    });
  } catch (error) {
    next(error);
  }
});

// Error Handler
app.use((error, req, res, next) => {
  console.error(error);

  res.status(500).json({
    message: "Server error"
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
