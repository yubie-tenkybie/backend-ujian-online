import express from "express";
import db from "../db.js";

const router = express.Router();

// ✅ Ambil semua mapping
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM gform_mapping ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal mengambil data mapping." });
  }
});

// ✅ Tambah mapping baru
router.post("/", async (req, res) => {
  const { nama_mapel, sheet_id, gform_id } = req.body;
  if (!nama_mapel || !sheet_id || !gform_id)
    return res.status(400).json({ message: "Nama mapel dan sheet ID wajib diisi" });

  try {
    await db.query(
      "INSERT INTO gform_mapping (nama_mapel, sheet_id, gform_id) VALUES (?, ?, ?)",
      [nama_mapel, sheet_id, gform_id || "Form Responses 1"]
    );
    res.json({ message: "Mapping berhasil ditambahkan" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal menambahkan mapping" });
  }
});
// === PUT Edit Kelas ===
//
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nama_mapel, sheet_id, gform_id } = req.body;

    const [result] = await db.query(
      `UPDATE gform_mapping SET nama_mapel = ?, sheet_id = ?, gform_id = ? WHERE id = ?`,
      [nama_mapel, sheet_id, gform_id, id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: "Mapping tidak ditemukan" });

    res.json({ message: "✅ Mapping berhasil diperbarui" });
  } catch (err) {
    console.error("❌ Gagal memperbarui mapping", err);
    res.status(500).json({ error: "Gagal memperbarui mapping" });
  }
});

// ✅ Hapus mapping
router.delete("/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM gform_mapping WHERE id = ?", [req.params.id]);
    res.json({ message: "Mapping berhasil dihapus" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal menghapus mapping" });
  }
});


export default router;
