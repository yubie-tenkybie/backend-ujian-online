// hash_password.js
import bcrypt from "bcryptjs";

const passwordToHash = "123456"; // Ganti dengan password yang ingin di-hash

async function generateHash() {
  try {
    const hash = await bcrypt.hash(passwordToHash, 10);
    console.log("✅ Password asli:", passwordToHash);
    console.log("🔒 Hasil hash bcrypt:\n", hash);
  } catch (error) {
    console.error("❌ Gagal membuat hash:", error);
  }
}

generateHash();
