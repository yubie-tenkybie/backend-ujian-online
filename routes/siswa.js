import express from "express";
import db from "../db.js";
const router = express.Router();

/* ==========================
   📘 GET: Semua Data Siswa
   ========================== */
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        s.id AS siswa_id,
        s.nama AS siswa_nama,
        s.nisn,
        s.created_at,
        k.id AS kelas_id,
        k.nama AS kelas_nama,
        k.tingkat,
        j.id AS jurusan_id,
        j.nama AS jurusan_nama,
        j.kode AS jurusan_kode
      FROM siswa s
      LEFT JOIN kelas k ON s.kelas_id = k.id
      LEFT JOIN jurusan j ON k.jurusan_id = j.id
      ORDER BY s.nama ASC
    `);

    const data = rows.map((r) => ({
      id: r.siswa_id,
      nama: r.siswa_nama,
      nisn: r.nisn,
      created_at: r.created_at,
      kelas_id: r.kelas_id,
      kelas: {
        id: r.kelas_id,
        nama: r.kelas_nama,
        tingkat: r.tingkat,
        jurusan: {
          id: r.jurusan_id,
          nama: r.jurusan_nama,
          kode: r.jurusan_kode,
        },
      },
    }));

    res.json(data);
  } catch (err) {
    console.error("❌ Gagal ambil data siswa:", err);
    res.status(500).json({ error: "Gagal mengambil data siswa." });
  }
});

// ✅ Tambah siswa
router.post("/", async (req, res) => {
  const { nama, nisn, kelas_id } = req.body;
  if (!nama || !nisn || !kelas_id)
    return res.status(400).json({ error: "Data tidak lengkap" });

  try {
    await db.query(
      "INSERT INTO siswa (id, nama, nisn, kelas_id, created_at) VALUES (UUID(), ?, ?, ?, NOW())",
      [nama, nisn, kelas_id]
    );
    res.json({ message: "Siswa berhasil ditambahkan" });
  } catch (err) {
    res.status(500).json({ error: "Gagal menambah siswa" });
  }
});

// ✅ Edit siswa
router.put("/:id", async (req, res) => {
  const { nama, nisn, kelas_id } = req.body;
  try {
    await db.query(
      "UPDATE siswa SET nama=?, nisn=?, kelas_id=? WHERE id=?",
      [nama, nisn, kelas_id, req.params.id]
    );
    res.json({ message: "Siswa berhasil diperbarui" });
  } catch (err) {
    res.status(500).json({ error: "Gagal memperbarui siswa" });
  }
});

// ✅ Hapus siswa
router.delete("/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM siswa WHERE id=?", [req.params.id]);
    res.json({ message: "Siswa berhasil dihapus" });
  } catch (err) {
    res.status(500).json({ error: "Gagal menghapus siswa" });
  }
});

// ✅ Import siswa (dari Excel)
router.post("/import", async (req, res) => {
  const siswaData = req.body;
  if (!Array.isArray(siswaData) || siswaData.length === 0)
    return res.status(400).json({ error: "Data kosong" });

  try {
    const values = siswaData.map((s) => [
      s.nama,
      s.nisn,
      s.kelas_id,
    ]);
    await db.query(
      "INSERT INTO siswa (id, nama, nisn, kelas_id, created_at) VALUES " +
        values.map(() => "(UUID(), ?, ?, ?, NOW())").join(", "),
      values.flat()
    );
    res.json({ message: `Berhasil import ${siswaData.length} siswa` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal mengimport siswa" });
  }
});

// Ambil semua siswa berdasarkan kelas_id
router.get("/:kelas_id", async (req, res) => {
  try {
    const { kelas_id } = req.params;

    const [rows] = await db.execute(
      `SELECT s.*, k.nama AS kelas_nama, j.nama AS jurusan_nama
       FROM siswa s
       JOIN kelas k ON s.kelas_id = k.id
       JOIN jurusan j ON k.jurusan_id = j.id
       WHERE s.kelas_id = ?
       ORDER BY s.nama`,
      [kelas_id]
    );

    res.json(rows);
  } catch (err) {
    console.error("Error fetching siswa:", err);
    res.status(500).json({ error: "Gagal mengambil data siswa" });
  }
});

// ✅ Ambil data lengkap siswa + relasi kelas dan jurusan
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query(`
      SELECT 
        s.*, 
        k.id AS kelas_id, k.nama AS kelas_nama,
        j.id AS jurusan_id, j.nama AS jurusan_nama
      FROM siswa s
      LEFT JOIN kelas k ON s.kelas_id = k.id
      LEFT JOIN jurusan j ON k.jurusan_id = j.id
      WHERE s.id = ?
    `, [id]);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ error: "Siswa tidak ditemukan" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal mengambil data siswa" });
  }
});
router.get("/detail/:id", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        s.*, 
        k.nama AS kelas_nama,
        j.nama AS jurusan_nama
      FROM siswa s
      LEFT JOIN kelas k ON s.kelas_id = k.id
      LEFT JOIN jurusan j ON k.jurusan_id = j.id
      WHERE s.id = ?
    `, [req.params.id]);

    if (rows.length === 0) return res.status(404).json({ error: "Siswa tidak ditemukan" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil detail siswa" });
  }
});

export default router;
