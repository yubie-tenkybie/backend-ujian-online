import express from "express";
import db from "../db.js";

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        k.id, 
        k.nama, 
        k.jurusan_id,
        k.tingkat,
        k.created_at,
        j.id AS jurusan_id,
        j.nama AS jurusan_nama
      FROM kelas k
      LEFT JOIN jurusan j ON j.id = k.jurusan_id
      ORDER BY j.nama, k.nama
    `);

    const formatted = rows.map(r => ({
      id: r.id,
      nama: r.nama,
      kelas: r.kelas,
      tingkat: r.tingkat,
      created_at: r.created_at,
      jurusan: {
        id: r.jurusan_id,
        nama: r.jurusan_nama
      }
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal mengambil data kelas" });
  }
});

// ✅ Ambil kelas berdasarkan jurusan_id
router.get("/:jurusan_id", async (req, res) => {
  try {
    const { jurusan_id } = req.params;

    const [rows] = await db.query(
      `
      SELECT k.*, j.nama AS jurusan_nama
      FROM kelas k
      LEFT JOIN jurusan j ON k.jurusan_id = j.id
      WHERE k.jurusan_id = ?
      ORDER BY k.nama
      `,
      [jurusan_id]
    );

    res.json(rows);
  } catch (err) {
    console.error("❌ Error GET kelas by jurusan:", err);
    res.status(500).json({ error: "Gagal mengambil kelas berdasarkan jurusan" });
  }
});

router.get('/api/kelas', async (req, res) => {
  const [rows] = await db.query(`
    SELECT k.id, k.nama, k.jurusan_id, j.nama AS jurusan_nama
    FROM kelas k
    LEFT JOIN jurusan j ON k.jurusan_id = j.id
  `)
  res.json(rows.map(k => ({
    id: k.id,
    nama: k.nama,
    jurusan: { id: k.jurusan_id, nama: k.jurusan_nama }
  })))
})
// === POST Tambah Kelas ===
//
router.post("/", async (req, res) => {
  try {
    const { nama, jurusan_id, tingkat } = req.body;
    if (!nama || !jurusan_id || !tingkat)
      return res.status(400).json({ error: "Nama, jurusan, dan tingkat wajib diisi" });

    await db.query(`INSERT INTO kelas (id, nama, jurusan_id, tingkat) VALUES (UUID(), ?, ?, ?)`, [
      nama,
      jurusan_id,
      tingkat,
    ]);

    res.json({ message: "✅ Kelas berhasil ditambahkan" });
  } catch (err) {
    console.error("❌ Gagal menambah kelas:", err);
    res.status(500).json({ error: "Gagal menambah kelas" });
  }
});

//
// === PUT Edit Kelas ===
//
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, jurusan_id, tingkat } = req.body;

    const [result] = await db.query(
      `UPDATE kelas SET nama = ?, jurusan_id = ?, tingkat = ? WHERE id = ?`,
      [nama, jurusan_id, tingkat, id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: "Kelas tidak ditemukan" });

    res.json({ message: "✅ Kelas berhasil diperbarui" });
  } catch (err) {
    console.error("❌ Gagal memperbarui kelas:", err);
    res.status(500).json({ error: "Gagal memperbarui kelas" });
  }
});

//
// === DELETE Kelas ===
//
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query(`DELETE FROM kelas WHERE id = ?`, [id]);

    if (result.affectedRows === 0) return res.status(404).json({ error: "Kelas tidak ditemukan" });

    res.json({ message: "✅ Kelas berhasil dihapus" });
  } catch (err) {
    console.error("❌ Gagal menghapus kelas:", err);
    res.status(500).json({ error: "Gagal menghapus kelas" });
  }
});
export default router;
