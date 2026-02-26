import express from "express";
import multer from "multer";
import xlsx from "xlsx";
import db from "../db.js";
import fs from "fs";
import { v4 as uuidv4 } from "uuid"; // ✅ import UUID



const router = express.Router();
const upload = multer({ dest: "uploads/" });

// Upload Excel siswa
router.post("/siswa", upload.single("file"), async (req, res) => {
  const file = req.file;
  const kelas_id = req.body.kelas_id;

  const workbook = xlsx.readFile(file.path);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = xlsx.utils.sheet_to_json(sheet);

  for (const row of data) {
    await db.query(
      "INSERT INTO siswa (nama, nis, kelas_id) VALUES (?, ?, ?)",
      [row.nama, row.nis, kelas_id]
    );
  }

  fs.unlinkSync(file.path);
  res.json({ success: true });
});

export default router;
