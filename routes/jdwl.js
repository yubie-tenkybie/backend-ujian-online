import express from "express";
import db from "../db.js";

const router = express.Router();

// ✅ Ambil semua jadwal ujian
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT ju.*, 
             mp.nama AS mata_pelajaran_nama,
             k.nama AS kelas_nama,
             k.tingkat,
             j.nama AS jurusan_nama
      FROM jadwal_ujian ju
      LEFT JOIN mata_pelajaran mp ON ju.mata_pelajaran_id = mp.id
      LEFT JOIN kelas k ON ju.kelas_id = k.id
      LEFT JOIN jurusan j ON k.jurusan_id = j.id
      ORDER BY ju.tanggal_mulai DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error("Gagal mengambil jadwal ujian:", err);
    res.status(500).json({ error: "Gagal mengambil jadwal ujian" });
  }
});

// ✅ Endpoint tambahan untuk dashboard (jadwal_ujian_all)
router.get("/all", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM jadwal_ujian");
    res.json(rows);
  } catch (err) {
    console.error("Error get jadwal ujian all:", err);
    res.status(500).json({ error: "Gagal ambil jadwal ujian all" });
  }
});

// ✅ Tambah jadwal ujian baru
router.post("/", async (req, res) => {
  const {
    mata_pelajaran_id,
    kelas_id,
    tanggal_mulai,
    tanggal_selesai,
    link_google_form,
    form_entry_mapping,
    status,
  } = req.body;

  try {
    await db.query(
      `INSERT INTO jadwal_ujian 
       (mata_pelajaran_id, kelas_id, tanggal_mulai, tanggal_selesai, link_google_form, form_entry_mapping, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        mata_pelajaran_id,
        kelas_id,
        tanggal_mulai,
        tanggal_selesai,
        link_google_form,
        form_entry_mapping,
        status || "aktif",
      ]
    );

    res.json({ success: true, message: "Jadwal ujian berhasil ditambahkan" });
  } catch (err) {
    console.error("Gagal menambah jadwal:", err);
    res.status(500).json({ error: "Gagal menambah jadwal" });
  }
});

// ✅ Edit jadwal ujian
router.put("/:id", async (req, res) => {
  const id = req.params.id;
  const {
    mata_pelajaran_id,
    kelas_id,
    tanggal_mulai,
    tanggal_selesai,
    link_google_form,
    form_entry_mapping,
    status,
  } = req.body;

  try {
    await db.query(
      `UPDATE jadwal_ujian 
       SET mata_pelajaran_id=?, kelas_id=?, tanggal_mulai=?, tanggal_selesai=?, link_google_form=?, form_entry_mapping=?, status=?
       WHERE id=?`,
      [
        mata_pelajaran_id,
        kelas_id,
        tanggal_mulai,
        tanggal_selesai,
        link_google_form,
        form_entry_mapping,
        status,
        id,
      ]
    );
    res.json({ success: true, message: "Jadwal ujian berhasil diperbarui" });
  } catch (err) {
    console.error("Gagal mengedit jadwal:", err);
    res.status(500).json({ error: "Gagal memperbarui jadwal" });
  }
});

// ✅ Hapus jadwal ujian
router.delete("/:id", async (req, res) => {
  const id = req.params.id;
  try {
    await db.query("DELETE FROM jadwal_ujian WHERE id = ?", [id]);
    res.json({ success: true, message: "Jadwal ujian berhasil dihapus" });
  } catch (err) {
    console.error("Gagal menghapus jadwal:", err);
    res.status(500).json({ error: "Gagal menghapus jadwal" });
  }
});

export default router;
