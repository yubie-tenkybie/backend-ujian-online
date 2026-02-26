import express from "express";
import db from "../db.js";
import { v4 as uuidv4 } from "uuid"; // ✅ import UUID

const router = express.Router();

// ✅ Get semua jurusan
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM jurusan ORDER BY nama");
    res.json(rows);
  } catch (error) {
    console.error("Gagal mengambil data jurusan:", error);
    res.status(500).json({ error: "Gagal mengambil data jurusan" });
  }
});

// ✅ Tambah jurusan (pakai UUID otomatis)
router.post("/", async (req, res) => {
  const { nama, kode } = req.body;

  if (!nama || !kode) {
    return res.status(400).json({ error: "Nama dan kode wajib diisi" });
  }

  try {
    const id = uuidv4(); // 🆔 generate ID unik
    await db.query("INSERT INTO jurusan (id, nama, kode) VALUES (?, ?, ?)", [
      id,
      nama,
      kode,
    ]);

    res.json({ success: true, id, message: "Jurusan berhasil ditambahkan" });
  } catch (error) {
    console.error("Error menambah jurusan:", error);
    res.status(500).json({ error: "Gagal menambah jurusan" });
  }
});

// ✅ Update jurusan
router.put("/:id", async (req, res) => {
  const { nama, kode } = req.body;

  try {
    await db.query("UPDATE jurusan SET nama=?, kode=? WHERE id=?", [
      nama,
      kode,
      req.params.id,
    ]);
    res.json({ success: true, message: "Jurusan berhasil diperbarui" });
  } catch (error) {
    console.error("Error update jurusan:", error);
    res.status(500).json({ error: "Gagal memperbarui jurusan" });
  }
});

// ✅ Hapus jurusan
router.delete("/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM jurusan WHERE id=?", [req.params.id]);
    res.json({ success: true, message: "Jurusan berhasil dihapus" });
  } catch (error) {
    console.error("Error hapus jurusan:", error);
    res.status(500).json({ error: "Gagal menghapus jurusan" });
  }
});

export default router;
