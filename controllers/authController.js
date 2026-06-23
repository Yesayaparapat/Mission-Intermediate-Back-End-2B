import db from "../config/database.js";
import bcrypt from "bcryptjs";

export const register = async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: "Semua field harus diisi!" });
  } 
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const query = "INSERT INTO users (username, email, password) VALUES (?, ?, ?)";
    await db.query(query, [username, email, hashedPassword]);

    res.status(201).json({ message: "Akun berhasil dibuat!" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "Email sudah terdaftar!" });
    }
    console.error(error);
    res.status(500).json({ message: "Terjadi kesalahan pada server!" });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Semua field harus diisi!" });
  }
  try {
    const query = "SELECT * FROM users WHERE email = ?";
    const [rows] = await db.query(query, [email]);
    if (rows.length === 0) {
      return res.status(401).json({ message: "Email atau password salah!" });
    }
    const user = rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Email atau password salah!" });
    }
    res.status(200).json({ message: "Login berhasil!", user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Terjadi kesalahan pada server!" });
  }
};

export const movies = async (req, res) => {
  try {
    const query = "SELECT * FROM movies";
    const [rows] = await db.query(query);
    res.status(200).json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Terjadi kesalahan pada server!" });
  }
};

export const movie = async (req, res) => {
  const { id } = req.params;
  try {
    const query = "SELECT * FROM movies WHERE id = ?";
    const [rows] = await db.query(query, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Film tidak ditemukan!" });
    }
    const movie = rows[0];
    res.status(200).json(movie);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Terjadi kesalahan pada server!" });
  }
};

export const createMovie = async (req, res) => {
  const { title, synopsis, release_date, duration, genre, director, poster_url, created_at, updated_at } = req.body;
  if (!title || !synopsis || !release_date || !duration || !genre || !director || !poster_url || !created_at || !updated_at) {
    return res.status(400).json({ message: "Semua field harus diisi!" });
  }
  try {
    const query = "INSERT INTO movies (title, synopsis, release_date, duration, genre, director, poster_url, created_at, updated_at) VALUES (?, ?, ?, ?, ? ,?, ?, ?, ?)";
    await db.query(query, [title, synopsis, release_date, duration, genre, director, poster_url, created_at, updated_at]);
    res.status(201).json({ message: "Film berhasil ditambahkan!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Terjadi kesalahan pada server!" });
  }
};

export const updateMovie = async (req, res) => {
  const { id } = req.params;
  const { title, synopsis, release_date, duration, genre, director, poster_url, created_at, updated_at } = req.body;

  if (!title || !synopsis || !release_date || !duration || !genre || !director || !poster_url || !created_at || !updated_at) {
    return res.status(400).json({ message: "Semua field harus diisi!" });
  }

  try {
    const query = `
      UPDATE movies 
      SET title = ?, synopsis = ?, release_date = ?, duration = ?, genre = ?, director = ?, poster_url = ?, created_at = ?, updated_at = ? 
      WHERE id = ?
    `;
    await db.query(query, [title, synopsis, release_date, duration, genre, director, poster_url, created_at, updated_at, id]);
    res.status(200).json({ message: "Film berhasil diperbarui!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Terjadi kesalahan pada server!" });
  }
};

export const deleteMovie = async (req, res) => {
  const { id } = req.params;
  try {
    const query = "DELETE FROM movies WHERE id = ?";
    await db.query(query, [id]);
    res.status(200).json({ message: "Film berhasil dihapus!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Terjadi kesalahan pada server!" });
  }
};
