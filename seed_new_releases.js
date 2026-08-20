import db from "./config/database.js";

async function run() {
  try {
    console.log("Memulai penataan ulang poster rilis baru berdasarkan ID terkecil...");

    // ID 20 -> rilis1.png (Big Hero 6)
    console.log("Memperbarui ID 20 (Big Hero 6) -> rilis1.png");
    await db.query(`
      UPDATE movies 
      SET poster_url = 'http://localhost:5000/posters/rilis1.png', is_new_release = 1 
      WHERE id = 20
    `);

    // ID 26 -> rilis2.png (All of us are dead)
    console.log("Memperbarui ID 26 (All of us are dead) -> rilis2.png");
    await db.query(`
      UPDATE movies 
      SET poster_url = 'http://localhost:5000/posters/rilis2.png', is_new_release = 1 
      WHERE id = 26
    `);

    // ID 27 -> rilis3.png (Mising)
    console.log("Memperbarui ID 27 (Mising) -> rilis3.png");
    await db.query(`
      UPDATE movies 
      SET poster_url = 'http://localhost:5000/posters/rilis3.png', is_new_release = 1 
      WHERE id = 27
    `);

    // ID 32 -> rilis4.png (Oppenheimer)
    console.log("Memperbarui ID 32 (Oppenheimer) -> rilis4.png");
    await db.query(`
      UPDATE movies 
      SET poster_url = 'http://localhost:5000/posters/rilis4.png', is_new_release = 1 
      WHERE id = 32
    `);

    // ID 33 -> rilis5.png (The Last of Us)
    console.log("Memperbarui ID 33 (The Last of Us) -> rilis5.png");
    await db.query(`
      UPDATE movies 
      SET poster_url = 'http://localhost:5000/posters/rilis5.png', is_new_release = 1 
      WHERE id = 33
    `);

    console.log("Semua data rilis baru berhasil ditata ulang!");
    
    // Tampilkan hasil akhir movies dengan is_new_release = 1 diurutkan berdasarkan id
    const [results] = await db.query(`
      SELECT id, title, poster_url, is_new_release 
      FROM movies 
      WHERE is_new_release = 1 
      ORDER BY id ASC
    `);
    console.log("FILM RILIS BARU SAAT INI (URUT ID ASC):");
    console.log(results);

  } catch (error) {
    console.error("Gagal memperbarui database:", error);
  } finally {
    process.exit(0);
  }
}

run();
