import express from "express";
import db from "../db.js";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();

// ✅ GET semua mata pelajaran
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM mata_pelajaran ORDER BY nama");
    res.json(rows);
  } catch (err) {
    console.error("Gagal mengambil data mata pelajaran:", err);
    res.status(500).json({ error: "Gagal mengambil data mata pelajaran" });
  }
});

// ✅ POST tambah mata pelajaran
router.post("/", async (req, res) => {
  const { nama, kode } = req.body;
  if (!nama || !kode) return res.status(400).json({ error: "Data belum lengkap" });

  try {
    const id = uuidv4();
    await db.query("INSERT INTO mata_pelajaran (id, nama, kode) VALUES (?, ?, ?)", [id, nama, kode]);
    res.json({ success: true, message: "Mata pelajaran berhasil ditambahkan", id });
  } catch (err) {
    console.error("Gagal menambah mata pelajaran:", err);
    res.status(500).json({ error: "Gagal menambah mata pelajaran" });
  }
});

// ✅ PUT update mata pelajaran
router.put("/:id", async (req, res) => {
  const { nama, kode } = req.body;
  try {
    await db.query("UPDATE mata_pelajaran SET nama=?, kode=? WHERE id=?", [nama, kode, req.params.id]);
    res.json({ success: true, message: "Mata pelajaran berhasil diperbarui" });
  } catch (err) {
    console.error("Gagal memperbarui mata pelajaran:", err);
    res.status(500).json({ error: "Gagal memperbarui mata pelajaran" });
  }
});

// ✅ DELETE hapus mata pelajaran
router.delete("/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM mata_pelajaran WHERE id=?", [req.params.id]);
    res.json({ success: true, message: "Mata pelajaran berhasil dihapus" });
  } catch (err) {
    console.error("Gagal menghapus mata pelajaran:", err);
    res.status(500).json({ error: "Gagal menghapus mata pelajaran" });
  }
});

export default router;
