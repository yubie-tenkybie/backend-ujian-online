// routes/jadwal.js
import express from "express";
import db from "../db.js";
const router = express.Router();

// 🔹 Ambil semua jadwal ujian (untuk dashboard admin)
router.get("/all", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM jadwal_ujian ORDER BY tanggal_mulai DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error("Error jadwal ujian:", err);
    res.status(500).json({ error: "Gagal mengambil data jadwal ujian" });
  }
});

// 🔹 Ambil jadwal ujian untuk kelas tertentu (portal siswa)
router.get("/:kelas_id", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM jadwal_ujian WHERE kelas_id = ? ORDER BY tanggal_mulai",
      [req.params.kelas_id]
    );
    res.json(rows);
  } catch (err) {
    console.error("Error jadwal ujian by kelas:", err);
    res.status(500).json({ error: "Gagal mengambil jadwal kelas" });
  }
});

export default router;
