import db from "../config/database.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import { sendVerificationEmail } from "../utils/mailer.js";


export const register = async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: "Semua field harus diisi!" });
  }
  try {
    const token = uuidv4();

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const query = "INSERT INTO users (username, email, password, verification_token) VALUES (?, ?, ?, ?)";
    await db.query(query, [username, email, hashedPassword, token]);

    await sendVerificationEmail(email, token);

    res.status(201).json({ message: "Akun berhasil dibuat! Silakan cek email Anda untuk verifikasi." });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      if (error.message.includes("email")) {
        return res.status(400).json({ message: "Email sudah terdaftar!" });
      } else if (error.message.includes("username")) {
        return res.status(400).json({ message: "Username sudah terdaftar!" });
      }
      return res.status(400).json({ message: "Username atau Email sudah terdaftar!" });
    }
    console.error(error);
    res.status(500).json({ message: "Terjadi kesalahan pada server!" });
  }
};

export const verifyEmail = async (req, res) => {
  const { token } = req.query;

  if (!token) {
    return res.status(400).json({ message: "Invalid Verification Token" });
  }

  try {
    const querySelect = "SELECT * FROM users WHERE verification_token = ?";
    const [rows] = await db.query(querySelect, [token]);

    if (rows.length === 0) {
      return res.status(400).json({ message: "Invalid Verification Token" });
    }

    const user = rows[0];

    const queryUpdate = "UPDATE users SET verification_token = NULL WHERE id = ?";
    await db.query(queryUpdate, [user.id]);

    return res.status(200).json({ message: "Email Verified Successfully" });
  } catch (error) {
    console.error("Gagal melakukan verifikasi email:", error);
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

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );


    res.status(200).json({
      message: "Login berhasil!",
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Terjadi kesalahan pada server!" });
  }
};

export const movies = async (req, res) => {
  try {
    const { search, genre, category, sort, order } = req.query;
    let sql = "SELECT * FROM movies";
    const conditions = [];
    const queryParams = [];

    if (search) {
      conditions.push("title LIKE ?");
      queryParams.push(`%${search}%`);
    }

    if (genre) {
      const genreMapping = {
        "aksi": "Action",
        "komedi": "Comedy",
        "petualangan": "Adventure",
        "kejahatan": "Crime",
        "anak-anak": "Kids",
        "perang": "War",
        "romantis": "Romance",
        "sains & alam": "Science",
        "drama": "Drama",
        "thriller": "Thriller",
        "anime": "Anime",
        "horror": "Horror"
      };
      const mappedGenre = genreMapping[genre.toLowerCase()] || genre;
      conditions.push("genre LIKE ?");
      queryParams.push(`%${mappedGenre}%`);
    }

    if (category) {
      if (category.toLowerCase() === "film") {
        conditions.push("episodes = 'Film'");
      } else if (category.toLowerCase() === "series") {
        conditions.push("episodes != 'Film'");
      } else {
        conditions.push("genre = ?");
        queryParams.push(category);
      }
    }

    if (conditions.length > 0) {
      sql += " WHERE " + conditions.join(" AND ");
    }

    if (sort) {
      let sortColumn = "id";
      let sortOrder = "DESC";

      if (sort === "rating") {
        sortColumn = "rating";
        sortOrder = "DESC";
      } else if (sort === "release_date" || sort === "newest") {
        sortColumn = "release_date";
        sortOrder = "DESC";
      } else if (sort === "title") {
        sortColumn = "title";
        sortOrder = "ASC";
      }

      if (order && (order.toUpperCase() === "ASC" || order.toUpperCase() === "DESC")) {
        sortOrder = order.toUpperCase();
      }
      sql += ` ORDER BY ${sortColumn} ${sortOrder}`;
    } else {
      sql += " ORDER BY id DESC";
    }

    const [rows] = await db.query(sql, queryParams);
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

export const updateMoviePoster = async (req, res) => {
  const { id } = req.params;
  const { poster_url } = req.body;
  
  if (!poster_url) {
    return res.status(400).json({ message: "poster_url harus diisi!" });
  }
  
  try {
    const query = "UPDATE movies SET poster_url = ? WHERE id = ?";
    await db.query(query, [poster_url, id]);
    res.status(200).json({ message: "Poster film berhasil diperbarui!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Terjadi kesalahan pada server!" });
  }
};

