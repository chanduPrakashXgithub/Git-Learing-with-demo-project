import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/attendanceDB", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
}).then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.log("❌ DB Error:", err));

// Schema
const attendanceSchema = new mongoose.Schema({
    date: { type: String, required: true },
    present: { type: Boolean, default: false }
});
const Attendance = mongoose.model("Attendance", attendanceSchema);

// Routes
app.get("/api/attendance", async (req, res) => {
    const data = await Attendance.find();
    res.json(data);
});

app.post("/api/attendance", async (req, res) => {
    const { date } = req.body;
    let entry = await Attendance.findOne({ date });
    if (entry) {
        entry.present = !entry.present;
        await entry.save();
    } else {
        entry = new Attendance({ date, present: true });
        await entry.save();
    }
    res.json(entry);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
