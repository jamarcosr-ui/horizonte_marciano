require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const sharp = require('sharp');
const crypto = require('crypto');
const fs = require('fs').promises;

const app = express();
app.use(cors());
app.use(express.json());
const port = 3001;

// Serve static files from the 'public' directory
app.use('/public', express.static(path.join(__dirname, 'public')));

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || '$2b$10$JCO1VXU5qtCvo.CKOdOPJu3hRX57B3uq1FC3bbbX8OFqCCBzMxFR2';

const pool = require('./db'); // Import the shared MySQL pool

app.get('/', async (req, res) => {
  try {
    // Test connection using the imported pool
    const [rows] = await pool.execute('SELECT 1 + 1 AS solution');
    console.log('Conexión a la base de datos MySQL exitosa. Solución:', rows[0].solution);
    res.send('✅ Conexión a la base de datos MySQL exitosa.');
  } catch (error) {
    console.error('Error al conectar a la base de datos MySQL:', error);
    res.status(500).send('❌ Error al conectar a la base de datos MySQL.');
  }
});

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token == null) return res.sendStatus(401);
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

app.post('/auth/login', async (req, res) => {
  const { username, password } = req.body;
  if (username !== ADMIN_USERNAME) {
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }
  const isPasswordValid = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
  if (!isPasswordValid) {
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }
  const user = { name: ADMIN_USERNAME };
  const accessToken = jwt.sign(user, JWT_SECRET, { expiresIn: '1h' });
  res.json({ accessToken });
});

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// New route for file upload
app.post('/admin/upload', authenticateToken, upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).send('No file uploaded.');
  }

  try {
    const hash = crypto.createHash('sha256').update(req.file.buffer).digest('hex');
    const filename = `${hash}.webp`;
    const outputPath = path.join(__dirname, 'public/images', filename);

    // Check if file already exists
    try {
      await fs.access(outputPath);
      // If fs.access doesn't throw, the file exists. We can just return the path.
      console.log(`Image already exists: ${filename}. Reusing.`)
    } catch (error) {
      // If fs.access throws, the file doesn't exist. We need to create it.
      await sharp(req.file.buffer)
        .webp({ quality: 80 })
        .toFile(outputPath);
      console.log(`New image created: ${filename}`);
    }

    res.json({ filePath: `images/${filename}` });

  } catch (error) {
    console.error('Error processing image:', error);
    res.status(500).send('Error processing image.');
  }
});

app.get('/news', async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 9;
  const offset = (page - 1) * limit;
  const searchTerm = req.query.search ? req.query.search.toLowerCase() : '';
  const tagFilter = req.query.tag ? req.query.tag.toLowerCase() : '';

  try {
    let whereClauses = [];
    let queryParams = [];

    if (searchTerm) {
      whereClauses.push(`(LOWER(title_es) LIKE ? OR LOWER(title_en) LIKE ? OR LOWER(content_es) LIKE ? OR LOWER(content_en) LIKE ?)`);
      queryParams.push(`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`);
    }

    if (tagFilter && tagFilter !== 'todas') {
      whereClauses.push(`LOWER(tag) = ?`);
      queryParams.push(tagFilter);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const totalQuery = `SELECT COUNT(*) FROM news ${whereSql}`;
    const [totalRows] = await pool.execute(totalQuery, queryParams);
    const total = parseInt(totalRows[0].count, 10);

    const newsQuery = `SELECT * FROM news ${whereSql} ORDER BY date DESC LIMIT ? OFFSET ?`;
    const newsParams = [...queryParams, limit, offset];
    const [newsRows] = await pool.execute(newsQuery, newsParams);

    res.json({
      news: newsRows,
      total: total,
      page,
      limit,
    });
  } catch (error) {
    console.error('Error al obtener noticias con búsqueda/filtro:', error);
    res.status(500).send('❌ Error al obtener noticias.');
  }
});

app.get('/news/tags', async (req, res) => {
  const tags = ["Todas", "Misiones", "Clima", "Tecnología", "Ciencia"];
  res.json(tags);
});

app.get('/news/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.execute('SELECT * FROM news WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send('Noticia no encontrada');
    }
    res.json(rows[0]);
  } catch (error) {
    console.error(`Error al obtener la noticia con ID ${id}:`, error);
    res.status(500).send('❌ Error al obtener la noticia.');
  }
});

app.get('/admin/news', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM news ORDER BY date DESC');
    res.json(rows);
  } catch (error) {
    console.error('Error al obtener todas las noticias para administración:', error);
    res.status(500).send('❌ Error al obtener noticias para administración.');
  }
});

app.post('/admin/news', authenticateToken, async (req, res) => {
  const { title_es, title_en, excerpt_es, excerpt_en, content_es, content_en, image_file, date, tag, hero, sol, martian_month, martian_year, show_on_timeline } = req.body;
  try {
    const [result] = await pool.execute(
      'INSERT INTO news (title_es, title_en, excerpt_es, excerpt_en, content_es, content_en, image_file, date, tag, hero, sol, martian_month, martian_year, show_on_timeline) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [title_es, title_en, excerpt_es, excerpt_en, content_es, content_en, image_file, date, tag, hero, sol, martian_month, martian_year, show_on_timeline]
    );
    res.status(201).json({ id: result.insertId, ...req.body }); // Return insertId and the data sent
  } catch (error) {
    console.error('Error al crear una nueva noticia:', error);
    res.status(500).send('❌ Error al crear la noticia.');
  }
});

app.put('/admin/news/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title_es, title_en, excerpt_es, excerpt_en, content_es, content_en, image_file, date, tag, hero, sol, martian_month, martian_year, show_on_timeline } = req.body;
  try {
    const [result] = await pool.execute(
      'UPDATE news SET title_es = ?, title_en = ?, excerpt_es = ?, excerpt_en = ?, content_es = ?, content_en = ?, image_file = ?, date = ?, tag = ?, hero = ?, sol = ?, martian_month = ?, martian_year = ?, show_on_timeline = ? WHERE id = ?',
      [title_es, title_en, excerpt_es, excerpt_en, content_es, content_en, image_file, date, tag, hero, sol, martian_month, martian_year, show_on_timeline, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).send('Noticia no encontrada');
    }
    res.json({ id: id, ...req.body }); // Return the updated data
  } catch (error) {
    console.error(`Error al actualizar la noticia con ID ${id}:`, error);
    res.status(500).send('❌ Error al actualizar la noticia.');
  }
});

app.delete('/admin/news/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.execute('DELETE FROM news WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).send('Noticia no encontrada');
    }
    res.status(204).send();
  } catch (error) {
    console.error(`Error al eliminar la noticia con ID ${id}:`, error);
    res.status(500).send('❌ Error al eliminar la noticia.');
  }
});

app.get('/missions', async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 9;
  const offset = (page - 1) * limit;
  const searchTerm = req.query.search ? req.query.search.toLowerCase() : '';

  try {
    let whereClauses = [];
    let queryParams = [];

    if (searchTerm) {
      whereClauses.push(`(LOWER(name_es) LIKE ? OR LOWER(name_en) LIKE ? OR LOWER(summary_es) LIKE ? OR LOWER(summary_en) LIKE ?)`);
      queryParams.push(`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const totalQuery = `SELECT COUNT(*) FROM missions ${whereSql}`;
    const [totalRows] = await pool.execute(totalQuery, queryParams);
    const total = parseInt(totalRows[0].count, 10);

    const missionsQuery = `SELECT * FROM missions ${whereSql} ORDER BY date_start DESC LIMIT ? OFFSET ?`;
    const missionsParams = [...queryParams, limit, offset];
    const [missionsRows] = await pool.execute(missionsQuery, missionsParams);

    res.json({
      missions: missionsRows,
      total: total,
      page,
      limit,
    });
  } catch (error) {
    console.error('Error al obtener misiones con búsqueda:', error);
    res.status(500).send('❌ Error al obtener misiones.');
  }
});

app.get('/missions/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.execute('SELECT * FROM missions WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send('Misión no encontrada');
    }
    res.json(rows[0]);
  } catch (error) {
    console.error(`Error al obtener la misión con ID ${id}:`, error);
    res.status(500).send('❌ Error al obtener la misión.');
  }
});

app.get('/admin/missions', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM missions ORDER BY date_start DESC');
    res.json(rows);
  } catch (error) {
    console.error('Error al obtener todas las misiones para administración:', error);
    res.status(500).send('❌ Error al obtener misiones para administración.');
  }
});

app.post('/admin/missions', authenticateToken, async (req, res) => {
  const { name_es, name_en, type, status, date_start, date_end, summary_es, summary_en, content_es, content_en, image_file, sol, martian_month, martian_year, show_on_timeline } = req.body;
  try {
    const [result] = await pool.execute(
      'INSERT INTO missions (name_es, name_en, type, status, date_start, date_end, summary_es, summary_en, content_es, content_en, image_file, sol, martian_month, martian_year, show_on_timeline) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [name_es, name_en, type, status, date_start, date_end, summary_es, summary_en, content_es, content_en, image_file, sol, martian_month, martian_year, show_on_timeline]
    );
    res.status(201).json({ id: result.insertId, ...req.body }); // Return insertId and the data sent
  } catch (error) {
    console.error('Error al crear una nueva misión:', error);
    res.status(500).send('❌ Error al crear la misión.');
  }
});

app.put('/admin/missions/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { name_es, name_en, type, status, date_start, date_end, summary_es, summary_en, content_es, content_en, image_file, sol, martian_month, martian_year, show_on_timeline } = req.body;
  try {
    const [result] = await pool.execute(
      'UPDATE missions SET name_es = ?, name_en = ?, type = ?, status = ?, date_start = ?, date_end = ?, summary_es = ?, summary_en = ?, content_es = ?, content_en = ?, image_file = ?, sol = ?, martian_month = ?, martian_year = ?, show_on_timeline = ? WHERE id = ?',
      [name_es, name_en, type, status, date_start, date_end, summary_es, summary_en, content_es, content_en, image_file, sol, martian_month, martian_year, show_on_timeline, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).send('Misión no encontrada');
    }
    res.json({ id: id, ...req.body }); // Return the updated data
  } catch (error) {
    console.error(`Error al actualizar la misión con ID ${id}:`, error);
    res.status(500).send('❌ Error al actualizar la misión.');
  }
});

app.delete('/admin/missions/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.execute('DELETE FROM missions WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).send('Misión no encontrada');
    }
    res.status(204).send();
  } catch (error) {
    console.error(`Error al eliminar la misión con ID ${id}:`, error);
    res.status(500).send('❌ Error al eliminar la misión.');
  }
});

app.get('/timeline', async (req, res) => {
  try {
    const [newsRows] = await pool.execute(
      `SELECT id, title_es, title_en, date as sort_date, sol, martian_month, martian_year
       FROM news
       WHERE show_on_timeline = TRUE`
    );
    const newsItems = newsRows.map(item => ({ ...item, type: 'news' }));

    const [missionsRows] = await pool.execute(
      `SELECT id, name_es as title_es, name_en as title_en, date_start as sort_date, sol, martian_month, martian_year
       FROM missions
       WHERE show_on_timeline = TRUE`
    );
    const missionItems = missionsRows.map(item => ({ ...item, type: 'mission' }));

    const timelineItems = [...newsItems, ...missionItems].sort((a, b) => {
      return new Date(a.sort_date) - new Date(b.sort_date);
    });

    res.json(timelineItems);
  } catch (err) {
    console.error('Error fetching timeline data:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/admin/test', authenticateToken, async (req, res) => {
  res.json({ message: `Bienvenido al área de administración, ${req.user.name}!` });
});

app.listen(port, () => {
  console.log(`Servidor backend escuchando en http://localhost:${port}`);
});
