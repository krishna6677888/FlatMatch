const mongoose = require("mongoose");
module.exports = mongoose.model("User", new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, sparse: true },
  password: String,
  age: String, job: String, field: String,
  drink: String, smoke: String, diet: String
}));