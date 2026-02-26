import express from "express";
import db from "../db.js";
const router = express.Router();

// ✅ Ambil semua jadwal ujian + relasi lengkap
router.get("/all", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        j.id,
        j.mata_pelajaran_id,
        mp.nama AS mata_pelajaran_nama,
        k.id AS kelas_id,
        k.nama AS kelas_nama,
        jur.nama AS jurusan_nama,
        j.tanggal_mulai,
        j.tanggal_selesai,
        j.link_google_form,
        j.form_entry_mapping,
        j.status,
        j.created_at
      FROM jadwal_ujian j
      LEFT JOIN mata_pelajaran mp ON j.mata_pelajaran_id = mp.id
      LEFT JOIN kelas k ON j.kelas_id = k.id
      LEFT JOIN jurusan jur ON k.jurusan_id = jur.id
      ORDER BY j.tanggal_mulai DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal mengambil data jadwal ujian" });
  }
});

// ✅ Ambil semua jadwal ujian + relasi lengkap (mata pelajaran & kelas)
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        j.id,
        j.mata_pelajaran_id,
        mp.nama AS mata_pelajaran_nama,
        k.id AS kelas_id,
        k.nama AS kelas_nama,
        jur.nama AS jurusan_nama,
        j.tanggal_mulai,
        j.tanggal_selesai,
        j.link_google_form,
        j.form_entry_mapping,
        j.status
      FROM jadwal_ujian j
      LEFT JOIN mata_pelajaran mp ON j.mata_pelajaran_id = mp.id
      LEFT JOIN kelas k ON j.kelas_id = k.id
      LEFT JOIN jurusan jur ON k.jurusan_id = jur.id
      ORDER BY j.tanggal_mulai DESC
    `);

    // 🔧 Bentuk data sesuai struktur yang diharapkan frontend
    const formatted = rows.map((r) => ({
      id: r.id,
      mata_pelajaran_id: r.mata_pelajaran_id,
      mata_pelajaran: { nama: r.mata_pelajaran_nama },
      kelas_id: r.kelas_id,
      kelas: { nama: r.kelas_nama, jurusan: { nama: r.jurusan_nama } },
      tanggal_mulai: r.tanggal_mulai,
      tanggal_selesai: r.tanggal_selesai,
      link_google_form: r.link_google_form,
      form_entry_mapping: r.form_entry_mapping,
      status: r.status,
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal mengambil data jadwal ujian" });
  }
});



// ✅ Tambah jadwal ujian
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
      (id, mata_pelajaran_id, kelas_id, tanggal_mulai, tanggal_selesai, link_google_form, form_entry_mapping, status, created_at)
      VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        mata_pelajaran_id,
        kelas_id,
        tanggal_mulai,
        tanggal_selesai,
        link_google_form,
        form_entry_mapping || null,
        status || "aktif",
      ]
    );
    res.json({ message: "Jadwal ujian berhasil ditambahkan" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal menambah jadwal ujian" });
  }
});

// ✅ Edit jadwal ujian
router.put("/:id", async (req, res) => {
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
        form_entry_mapping || null,
        status,
        req.params.id,
      ]
    );
    res.json({ message: "Jadwal ujian berhasil diperbarui" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal memperbarui jadwal ujian" });
  }
});

// ✅ Hapus jadwal ujian
router.delete("/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM jadwal_ujian WHERE id=?", [req.params.id]);
    res.json({ message: "Jadwal ujian berhasil dihapus" });
  } catch (err) {
    res.status(500).json({ error: "Gagal menghapus jadwal ujian" });
  }
});

// ✅ Endpoint untuk statistik (DashboardMenu.tsx)
router.get("/all", async (req, res) => {
  try {
    const [[jumlahJadwal]] = await db.query("SELECT COUNT(*) AS total FROM jadwal_ujian");
    const [[jumlahSiswa]] = await db.query("SELECT COUNT(*) AS total FROM siswa");
    const [[jumlahMapel]] = await db.query("SELECT COUNT(*) AS total FROM mata_pelajaran");
    const [[jumlahKelas]] = await db.query("SELECT COUNT(*) AS total FROM kelas");

    res.json({
      jadwal_ujian: jumlahJadwal.total,
      siswa: jumlahSiswa.total,
      mata_pelajaran: jumlahMapel.total,
      kelas: jumlahKelas.total,
    });
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil statistik" });
  }
});


// ✅ Ambil jadwal ujian aktif berdasarkan kelas_id
router.get("/:kelas_id", async (req, res) => {
  try {
    const { kelas_id } = req.params;

    const [rows] = await db.query(`
      SELECT 
        j.id,
        j.mata_pelajaran_id,
        mp.nama AS mata_pelajaran_nama,
        k.id AS kelas_id,
        k.nama AS kelas_nama,
        jur.nama AS jurusan_nama,
        j.tanggal_mulai,
        j.tanggal_selesai,
        j.link_google_form,
        j.form_entry_mapping,
        j.status
      FROM jadwal_ujian j
      LEFT JOIN mata_pelajaran mp ON j.mata_pelajaran_id = mp.id
      LEFT JOIN kelas k ON j.kelas_id = k.id
      LEFT JOIN jurusan jur ON k.jurusan_id = jur.id
      WHERE j.kelas_id = ? AND j.status = 'aktif'
      ORDER BY j.tanggal_mulai ASC
    `, [kelas_id]);

    if (!rows.length) {
      // 🟡 Tidak ada jadwal untuk kelas ini
      return res.status(200).json([]); // kirim array kosong
    }

    res.json(rows);
  } catch (err) {
    console.error("❌ Gagal mengambil jadwal ujian:", err);
    res.status(500).json({ error: "Gagal mengambil jadwal ujian" });
  }
});



export default router;
