import express from "express";
import db from "../db.js";

const router = express.Router();

//
// === GET Semua Mata Pelajaran ===
//
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, nama, kode, created_at
      FROM mata_pelajaran
      ORDER BY nama ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error("❌ Gagal mengambil data mata pelajaran:", err);
    res.status(500).json({ error: "Gagal mengambil data mata pelajaran" });
  }
});

//
// === POST Tambah Mata Pelajaran ===
//
router.post("/", async (req, res) => {
  try {
    const { nama, kode } = req.body;

    if (!nama || !kode) {
      return res.status(400).json({ error: "Nama dan kode wajib diisi" });
    }

    await db.query(
      `INSERT INTO mata_pelajaran (id, nama, kode, created_at)
       VALUES (UUID(), ?, ?, NOW())`,
      [nama, kode]
    );

    res.json({ message: "✅ Mata pelajaran berhasil ditambahkan" });
  } catch (err) {
    console.error("❌ Gagal menambah mata pelajaran:", err);
    res.status(500).json({ error: "Gagal menambah mata pelajaran" });
  }
});

//
// === PUT Edit Mata Pelajaran ===
//
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, kode } = req.body;

    if (!nama || !kode) {
      return res.status(400).json({ error: "Nama dan kode wajib diisi" });
    }

    const [result] = await db.query(
      `UPDATE mata_pelajaran
       SET nama = ?, kode = ?
       WHERE id = ?`,
      [nama, kode, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Mata pelajaran tidak ditemukan" });
    }

    res.json({ message: "✅ Mata pelajaran berhasil diperbarui" });
  } catch (err) {
    console.error("❌ Gagal memperbarui mata pelajaran:", err);
    res.status(500).json({ error: "Gagal memperbarui mata pelajaran" });
  }
});

//
// === DELETE Mata Pelajaran ===
//
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      `DELETE FROM mata_pelajaran WHERE id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Mata pelajaran tidak ditemukan" });
    }

    res.json({ message: "✅ Mata pelajaran berhasil dihapus" });
  } catch (err) {
    console.error("❌ Gagal menghapus mata pelajaran:", err);
    res.status(500).json({ error: "Gagal menghapus mata pelajaran" });
  }
});

export default router;
