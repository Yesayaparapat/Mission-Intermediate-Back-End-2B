import db from "./config/database.js";

async function check() {
  try {
    const [columns] = await db.query("DESCRIBE movies");
    console.log("COLUMNS:");
    console.log(columns);
    
    const [rows] = await db.query("SELECT * FROM movies LIMIT 3");
    console.log("SAMPLE ROWS:");
    console.log(rows);
  } catch (error) {
    console.error("ERROR:", error);
  } finally {
    process.exit(0);
  }
}

check();
