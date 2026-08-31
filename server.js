import "dotenv/config";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

const memberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    plan: { type: String, required: true, trim: true },
    trainer: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    active: { type: Boolean, default: true }
  },
  { timestamps: true, collection: "members" }
);

const Member = mongoose.model("Member", memberSchema);

app.get("/api/items", async (_req, res) => res.json(await Member.find().sort({ createdAt: -1 })));
app.post("/api/items", async (req, res) => res.status(201).json(await Member.create(req.body)));
app.put("/api/items/:id", async (req, res) => {
  const item = await Member.findByIdAndUpdate(req.params.id, req.body, { returnDocument: "after", runValidators: true });
  if (!item) return res.status(404).json({ message: "Member is not found" });
  res.json(item);
});
app.delete("/api/items/:id", async (req, res) => {
  const item = await Member.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Member is not found" });
  res.json({ message: "Member deleted" });
});

const distPath = path.join(__dirname, "dist");
app.use(express.static(distPath));
app.use((_req, res) => res.sendFile(path.join(distPath, "index.html")));

mongoose
  .connect(process.env.MONGODB_URI, { dbName: "crud_gym_members" })
  .then(() => app.listen(PORT, () => console.log(`Gym Members running on port ${PORT}`)))
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
