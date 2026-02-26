// backend/routes/admin.js
import express from "express";
import db from "../db.js";
import bcrypt from "bcryptjs";

const router = express.Router();

// bantu fungsi untuk cek apakah string terlihat seperti bcrypt hash
function looksLikeBcryptHash(s) {
  if (!s || typeof s !== "string") return false;
  // bcrypt biasanya mulai dengan $2a$ or $2b$ or $2y$ dan panjang sekitar 60
  return /^\$2[aby]\$/.test(s);
}

router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ error: "Username dan password wajib diisi." });

  try {
    const [rows] = await db.query(
      "SELECT * FROM admin_users WHERE username = ? LIMIT 1",
      [username]
    );

    if (rows.length === 0)
      return res.status(401).json({ error: "Akun tidak ditemukan." });

    const admin = rows[0];

    const stored = admin.password_hash ?? admin.password ?? ""; // adaptif

    // 1) jika stored adalah bcrypt hash -> compare
    if (looksLikeBcryptHash(stored)) {
      const match = await bcrypt.compare(password, stored);
      if (!match) return res.status(401).json({ error: "Password salah." });

      // sukses -> kirim response (sesuai yang frontend harapkan)
      return res.json({
        success: true,
        message: "Login berhasil",
        user: {
          id: admin.id,
          username: admin.username,
          nama: admin.nama_lengkap || admin.nama || admin.username,
        },
        token: "dummy-token",
      });
    }

    // 2) jika stored bukan hash (diduga plain text)
    if (stored === password) {
      // sukses login — lakukan migrasi ke bcrypt (opsional tapi disarankan)
      try {
        const newHash = await bcrypt.hash(password, 10);
        // update kolom password_hash (jika nama kolom berbeda, sesuaikan)
        await db.query("UPDATE admin_users SET password_hash = ? WHERE id = ?", [
          newHash,
          admin.id,
        ]);
        console.log(`Password untuk user ${admin.username} telah dimigrasi ke hash.`);
      } catch (merr) {
        console.error("Gagal mengupdate hash password (migrasi):", merr);
        // tidak fatal — tetap lanjutkan login sukses
      }

      return res.json({
        success: true,
        message: "Login berhasil (password plain ditemukan, di-migrate ke hash).",
        user: {
          id: admin.id,
          username: admin.username,
          nama: admin.nama_lengkap || admin.nama || admin.username,
        },
        token: "dummy-token",
      });
    }

    // 3) tidak cocok
    return res.status(401).json({ error: "Password salah." });
  } catch (err) {
    console.error("Login gagal:", err);
    res.status(500).json({ error: "Terjadi kesalahan server." });
  }
});

router.get("/check", (req, res) => {
  res.json({ ok: true, message: "Admin API aktif" });
});

export default router;
