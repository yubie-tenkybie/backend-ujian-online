import cors from "cors";
import db from "./db.js";
import jurusanRoutes from "./routes/jurusan.js";
import kelasRoutes from "./routes/kelas.js";
import siswaRoutes from "./routes/siswa.js";
import mata_pelajaranRoutes from "./routes/mata_pelajaran.js";  // ✅ pastikan ini ada
import jadwalUjianRoutes from "./routes/jadwal_ujian.js"; // ✅ pastikan ini juga ada
import uploadRoutes from "./routes/upload.js";
import adminRoutes from "./routes/admin.js";
import ujianSiswaRoutes from "./routes/ujian_siswa.js";
import hasilUjianRoutes from "./routes/hasil_ujian.js";
import gformRoutes from "./routes/gform_mapping.js";

import express from "express";
import dotenv from "dotenv";
dotenv.config();


const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));
app.get('/api/ping', (req, res) => {
  res.json({ message: 'pong' })
})

// Tes koneksi
app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "Backend MySQL aktif dan siap!" });
});

// Semua route
app.use("/api/jurusan", jurusanRoutes);
app.use("/api/kelas", kelasRoutes);
app.use("/api/siswa", siswaRoutes);
app.use("/api/mata_pelajaran", mata_pelajaranRoutes);
app.use("/api/jadwal_ujian", jadwalUjianRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/ujian_siswa", ujianSiswaRoutes);
app.use("/api/hasil_ujian", hasilUjianRoutes);
app.use("/api/gform_mapping", gformRoutes);

app.get("/", (req, res) => res.send("Backend API is running 🚀"));


const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`🚀 Server berjalan di http://localhost:${port}`));
