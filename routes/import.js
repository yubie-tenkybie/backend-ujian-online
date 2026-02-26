router.post("/import", async (req, res) => {
  try {
    const siswa = req.body;
    if (!Array.isArray(siswa) || siswa.length === 0) {
      return res.status(400).json({ error: "Data siswa tidak valid" });
    }

    const values = siswa.map((s) => [uuidv4(), s.nama, s.nisn, s.kelas_id]);
    console.log("📥 Import data:", values);

    await db.query("INSERT INTO siswa (id, nama, nisn, kelas_id) VALUES ?", [values]);
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Gagal import siswa:", err);
    res.status(500).json({ error: err.message });
  }
});
