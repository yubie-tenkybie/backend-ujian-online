import express from "express";
import db from "../db.js";
import { google } from "googleapis";
import dotenv from "dotenv";
import fs from "fs";
import ExcelJS from "exceljs";

dotenv.config();

const router = express.Router();

// === KONFIGURASI GOOGLE SERVICE ACCOUNT ===
const SERVICE_ACCOUNT_PATH = process.env.GOOGLE_SERVICE_ACCOUNT_PATH || "./google-service-account.json";
let credentials = {};

try {
  const raw = fs.readFileSync(SERVICE_ACCOUNT_PATH, "utf8");
  credentials = JSON.parse(raw);
  console.log("✅ Google service account loaded from file");
} catch (err) {
  console.error("❌ Gagal membaca google-service-account.json:", err);
}

const auth = new google.auth.GoogleAuth({
  credentials,
  scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
});
const sheets = google.sheets({ version: "v4", auth });

// === GET SEMUA DATA HASIL UJIAN ===
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT * FROM hasil_ujian ORDER BY waktu_submit DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error("❌ Error GET hasil ujian:", err);
    res.status(500).json({ error: "Gagal mengambil data hasil ujian" });
  }
});

// === SYNC DATA GOOGLE SHEET ===
router.get("/sync", async (req, res) => {
  try {
    const [maps] = await db.query("SELECT * FROM gform_mapping");
    if (maps.length === 0) {
      return res.status(404).json({ message: "Tidak ada mapping GForm/Sheet di database." });
    }

    let total_inserted = 0;
    let allData = [];

    for (const m of maps) {
      console.log(`🔄 Sinkronisasi sheet: ${m.nama_mapel} (${m.sheet_id})`);

      try {
        const response = await sheets.spreadsheets.values.get({
          spreadsheetId: m.sheet_id,
          range: `${m.sheet_name || "Form Responses 1"}!A:Z`,
        });

        const rows = response.data.values;
        if (!rows || rows.length < 2) continue;

        const headers = rows[0].map((h) => h.trim());
        const data = rows.slice(1).map((row) => {
          const obj = {};
          headers.forEach((h, i) => (obj[h] = row[i] || ""));
          return obj;
        });

        for (const row of data) {
          const nama = row["Nama Lengkap"] || row["Nama"] || row["Nama Siswa"] || "";
          const nisn = row["NISN"] || "";
          const kelas = row["Kelas"] || "";
          const jurusan = row["Jurusan"] || "";
          const mapel = row["Mata Pelajaran"] || m.nama_mapel || "";
          const skor = parseFloat((row["Score"] || "0").split(" ")[0]) || 0;
          const waktu_submit = row["Timestamp"] || new Date();
          const jawaban_json = JSON.stringify(row);

          // Cegah duplikat
          const [cek] = await db.query(
            "SELECT id FROM hasil_ujian WHERE nisn=? AND mata_pelajaran_id=?",
            [nisn, mapel]
          );

          if (cek.length === 0) {
            await db.query(
              `INSERT INTO hasil_ujian 
                (nama, nisn, kelas_id, jurusan_id, mata_pelajaran_id, waktu_submit, skor, jawaban_json, link_google_form)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [nama, nisn, kelas, jurusan, mapel, waktu_submit, skor, jawaban_json, m.sheet_id]
            );
            total_inserted++;
          }
        }

        allData.push(...data);
      } catch (sheetErr) {
        console.error(`⚠️ Gagal sync sheet ${m.nama_mapel}:`, sheetErr.message);
      }
    }

    res.json({
      message: `Sinkronisasi selesai (${total_inserted} data baru).`,
      data: allData,
    });
  } catch (err) {
    console.error("❌ Gagal ambil data GForm:", err);
    res.status(500).json({ error: err.message });
  }
});

// === EXPORT HASIL UJIAN KE EXCEL ===
router.get("/export", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM hasil_ujian ORDER BY waktu_submit DESC");
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Hasil Ujian");

    sheet.columns = [
      { header: "Nama", key: "nama", width: 25 },
      { header: "NISN", key: "nisn", width: 15 },
      { header: "Kelas", key: "kelas_id", width: 12 },
      { header: "Jurusan", key: "jurusan_id", width: 20 },
      { header: "Mapel", key: "mata_pelajaran_id", width: 25 },
      { header: "Skor", key: "skor", width: 10 },
      { header: "Tanggal", key: "waktu_submit", width: 20 },
    ];

    sheet.addRows(rows);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=hasil_ujian.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// === CEK STATUS SUDAH & BELUM MENGERJAKAN ===
router.get("/status", async (req, res) => {
  try {
    const [siswa] = await db.query("SELECT * FROM siswa");
    const [hasil] = await db.query("SELECT DISTINCT nisn FROM hasil_ujian");

    const sudah = siswa.filter((s) => hasil.some((h) => h.nisn === s.nisn));
    const belum = siswa.filter((s) => !hasil.some((h) => h.nisn === s.nisn));

    res.json({
      total_siswa: siswa.length,
      total_sudah: sudah.length,
      total_belum: belum.length,
      sudah,
      belum,
    });
  } catch (err) {
    console.error("❌ Gagal hitung status ujian:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
