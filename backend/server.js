const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Atlas Connected");
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error);
  });

const grocerySchema = new mongoose.Schema({
  name: String,
  quantity: Number,
  category: String,
  purchased: Boolean
});

const Grocery = mongoose.model("Grocery", grocerySchema);

app.get("/", (req, res) => {
  res.send("Grocery List App Backend is Running");
});

app.get("/groceries", async (req, res) => {
  const groceries = await Grocery.find();
  res.json(groceries);
});

app.post("/groceries", async (req, res) => {
  const grocery = new Grocery(req.body);

  await grocery.save();

  res.json(grocery);
});

app.put("/groceries/:id", async (req, res) => {
  const grocery = await Grocery.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.json(grocery);
});

app.delete("/groceries/:id", async (req, res) => {
  await Grocery.findByIdAndDelete(req.params.id);

  res.json({
    message: "Item deleted"
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});