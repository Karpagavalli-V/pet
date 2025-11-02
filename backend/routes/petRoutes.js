import express from "express";
import Pet from "../models/Pet.js";

const router = express.Router();

// CREATE
router.post("/", async (req, res) => {
  try {
    const pet = new Pet(req.body);
    await pet.save();
    res.json(pet);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ
router.get("/", async (req, res) => {
  const pets = await Pet.find();
  res.json(pets);
});

// UPDATE
// UPDATE
router.put("/:id", async (req, res) => {
  try {
    if (req.body.status === "Adopted") {
      req.body.adoptedDate = new Date();
    }
    const updated = await Pet.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// DELETE
router.delete("/:id", async (req, res) => {
  try {
    await Pet.findByIdAndDelete(req.params.id);
    res.json({ message: "Pet deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
