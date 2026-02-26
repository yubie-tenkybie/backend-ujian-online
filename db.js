import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const db = mysql.createPool({

  host: "localhost",
  user: "root",
  password: "",
  database: "db_stm3",
});

console.log("✅ Terhubung ke MySQL!");
export default db;
