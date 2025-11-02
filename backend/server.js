import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import petRoutes from "./routes/petRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect("mongodb://127.0.0.1:27017/petadoption")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

app.use("/api/pets", petRoutes);

app.listen(5000, () => console.log("Server running on port 5000"));
