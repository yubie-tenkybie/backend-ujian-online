import express from "express";
import db from "../db.js";

const router = express.Router();

// ✅ Ambil semua data ujian siswa
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        us.*, 
        s.nama AS siswa_nama, 
        j.nama AS jurusan_nama,
        k.nama AS kelas_nama,
        mp.nama AS mata_pelajaran_nama
      FROM ujian_siswa us
      LEFT JOIN siswa s ON us.siswa_id = s.id
      LEFT JOIN kelas k ON s.kelas_id = k.id
      LEFT JOIN jurusan j ON k.jurusan_id = j.id
      LEFT JOIN jadwal_ujian ju ON us.jadwal_ujian_id = ju.id
      LEFT JOIN mata_pelajaran mp ON ju.mata_pelajaran_id = mp.id
      ORDER BY us.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal mengambil data ujian siswa" });
  }
});


// ✅ Ambil data ujian siswa berdasarkan ID siswa (untuk Portal Siswa)
router.get("/:siswa_id", async (req, res) => {
  try {
    const { siswa_id } = req.params;
    const [rows] = await db.query(`
      SELECT 
        us.*, 
        ju.mata_pelajaran_id, 
        ju.kelas_id, 
        ju.tanggal_mulai, 
        ju.tanggal_selesai, 
        ju.link_google_form,
        ju.status,
        ju.form_entry_mapping,
        mp.nama AS mata_pelajaran_nama
      FROM ujian_siswa us
      LEFT JOIN jadwal_ujian ju ON us.jadwal_ujian_id = ju.id
      LEFT JOIN mata_pelajaran mp ON ju.mata_pelajaran_id = mp.id
      WHERE us.siswa_id = ?
      ORDER BY ju.tanggal_mulai ASC
    `, [siswa_id]);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal mengambil data ujian siswa berdasarkan ID siswa" });
  }
});


// ✅ Tambah log ujian siswa
router.post("/", async (req, res) => {
  const { siswa_id, jadwal_ujian_id, sudah_dikerjakan, waktu_dikerjakan } = req.body;
  try {
    // Periksa apakah data ujian sudah ada untuk siswa & jadwal tersebut
    const [existing] = await db.query(
      `SELECT id FROM ujian_siswa WHERE siswa_id = ? AND jadwal_ujian_id = ? LIMIT 1`,
      [siswa_id, jadwal_ujian_id]
    );

    if (existing.length > 0) {
      // Jika sudah ada → update status dan waktu
      await db.query(
        `UPDATE ujian_siswa 
         SET sudah_dikerjakan = ?, waktu_dikerjakan = ?, created_at = NOW()
         WHERE siswa_id = ? AND jadwal_ujian_id = ?`,
        [sudah_dikerjakan || false, waktu_dikerjakan || null, siswa_id, jadwal_ujian_id]
      );
      res.json({ message: "Data ujian siswa berhasil diperbarui" });
    } else {
      // Jika belum ada → insert baru
      await db.query(
        `INSERT INTO ujian_siswa (id, siswa_id, jadwal_ujian_id, sudah_dikerjakan, waktu_dikerjakan, created_at)
         VALUES (UUID(), ?, ?, ?, ?, NOW())`,
        [siswa_id, jadwal_ujian_id, sudah_dikerjakan || false, waktu_dikerjakan || null]
      );
      res.json({ message: "Data ujian siswa berhasil ditambahkan" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal menambah atau memperbarui data ujian siswa" });
  }
});

export default router;
