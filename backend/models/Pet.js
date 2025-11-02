import mongoose from "mongoose";

const petSchema = new mongoose.Schema({
  name: String,
  type: String,
  age: Number,
  breed: String,
  status: { type: String, default: "Available" },
});

export default mongoose.model("Pet", petSchema);
