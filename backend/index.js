require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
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

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  ssl: {
    rejectUnauthorized: false,
  },
});

app.get('/', async (req, res) => {
  try {
    const client = await pool.connect();
    console.log('Conexión a la base de datos PostgreSQL exitosa.');
    client.release();
    res.send('✅ Conexión a la base de datos PostgreSQL exitosa.');
  } catch (error) {
    console.error('Error al conectar a la base de datos PostgreSQL:', error);
    res.status(500).send('❌ Error al conectar a la base de datos PostgreSQL.');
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
    const client = await pool.connect();
    let whereClauses = [];
    let queryParams = [];
    let paramIndex = 1;

    if (searchTerm) {
      whereClauses.push(`(LOWER(title_es) LIKE $${paramIndex} OR LOWER(title_en) LIKE $${paramIndex} OR LOWER(content_es) LIKE $${paramIndex} OR LOWER(content_en) LIKE $${paramIndex})`);
      queryParams.push(`%${searchTerm}%`);
      paramIndex++;
    }

    if (tagFilter && tagFilter !== 'todas') {
      whereClauses.push(`LOWER(tag) = $${paramIndex}`);
      queryParams.push(tagFilter);
      paramIndex++;
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const totalQuery = `SELECT COUNT(*) FROM news ${whereSql}`;
    const totalResult = await client.query(totalQuery, queryParams);
    const total = parseInt(totalResult.rows[0].count, 10);

    const newsQuery = `SELECT * FROM news ${whereSql} ORDER BY date DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    const newsParams = [...queryParams, limit, offset];
    const newsResult = await client.query(newsQuery, newsParams);

    client.release();

    res.json({
      news: newsResult.rows,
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
    const client = await pool.connect();
    const result = await client.query('SELECT * FROM news WHERE id = $1', [id]);
    client.release();
    if (result.rows.length === 0) {
      return res.status(404).send('Noticia no encontrada');
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error(`Error al obtener la noticia con ID ${id}:`, error);
    res.status(500).send('❌ Error al obtener la noticia.');
  }
});

app.get('/admin/news', authenticateToken, async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10; // Default limit for admin news
  const offset = (page - 1) * limit;
  const searchTerm = req.query.search ? req.query.search.toLowerCase() : '';

  try {
    const client = await pool.connect();
    let whereClauses = [];
    let queryParams = [];
    let paramIndex = 1;

    if (searchTerm) {
      whereClauses.push(`(LOWER(title_es) LIKE $${paramIndex} OR LOWER(title_en) LIKE $${paramIndex})`);
      queryParams.push(`%${searchTerm}%`);
      paramIndex++;
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const totalQuery = `SELECT COUNT(*) FROM news ${whereSql}`;
    const totalResult = await client.query(totalQuery, whereClauses.length > 0 ? queryParams : []);
    const total = parseInt(totalResult.rows[0].count, 10);

    const newsQuery = `SELECT * FROM news ${whereSql} ORDER BY date DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    const newsParams = [...queryParams, limit, offset];
    const newsResult = await client.query(newsQuery, newsParams);

    client.release();

    res.json({
      news: newsResult.rows,
      total: total,
      page,
      limit,
    });
  } catch (error) {
    console.error('Error al obtener todas las noticias para administración:', error);
    res.status(500).send('❌ Error al obtener noticias para administración.');
  }
});

app.post('/admin/news', authenticateToken, async (req, res) => {
  const { title_es, title_en, excerpt_es, excerpt_en, content_es, content_en, image_file, date, tag, hero, sol, martian_month, martian_year } = req.body;
  try {
    const client = await pool.connect();
    const result = await client.query(
      'INSERT INTO news (title_es, title_en, excerpt_es, excerpt_en, content_es, content_en, image_file, date, tag, hero, sol, martian_month, martian_year) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *',
      [title_es, title_en, excerpt_es, excerpt_en, content_es, content_en, image_file, date, tag, hero, sol, martian_month, martian_year]
    );
    client.release();
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear una nueva noticia:', error);
    res.status(500).send('❌ Error al crear la noticia.');
  }
});

app.put('/admin/news/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title_es, title_en, excerpt_es, excerpt_en, content_es, content_en, image_file, date, tag, hero, sol, martian_month, martian_year } = req.body;
  try {
    const client = await pool.connect();
    const result = await client.query(
      'UPDATE news SET title_es = $1, title_en = $2, excerpt_es = $3, excerpt_en = $4, content_es = $5, content_en = $6, image_file = $7, date = $8, tag = $9, hero = $10, sol = $11, martian_month = $12, martian_year = $13 WHERE id = $14 RETURNING *',
      [title_es, title_en, excerpt_es, excerpt_en, content_es, content_en, image_file, date, tag, hero, sol, martian_month, martian_year, id]
    );
    client.release();
    if (result.rows.length === 0) {
      return res.status(404).send('Noticia no encontrada');
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error(`Error al actualizar la noticia con ID ${id}:`, error);
    res.status(500).send('❌ Error al actualizar la noticia.');
  }
});

app.delete('/admin/news/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const client = await pool.connect();
    const result = await client.query('DELETE FROM news WHERE id = $1 RETURNING *', [id]);
    client.release();
    if (result.rows.length === 0) {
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
    const client = await pool.connect();
    let whereClauses = [];
    let queryParams = [];
    let paramIndex = 1;

    if (searchTerm) {
      whereClauses.push(`(LOWER(name_es) LIKE $${paramIndex} OR LOWER(name_en) LIKE $${paramIndex} OR LOWER(summary_es) LIKE $${paramIndex} OR LOWER(summary_en) LIKE $${paramIndex})`);
      queryParams.push(`%${searchTerm}%`);
      paramIndex++;
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const totalQuery = `SELECT COUNT(*) FROM missions ${whereSql}`;
    const totalResult = await client.query(totalQuery, queryParams);
    const total = parseInt(totalResult.rows[0].count, 10);

    const missionsQuery = `SELECT * FROM missions ${whereSql} ORDER BY date_start DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    const missionsParams = [...queryParams, limit, offset];
    const missionsResult = await client.query(missionsQuery, missionsParams);

    client.release();

    res.json({
      missions: missionsResult.rows,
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
    const client = await pool.connect();
    const result = await client.query('SELECT * FROM missions WHERE id = $1', [id]);
    client.release();
    if (result.rows.length === 0) {
      return res.status(404).send('Misión no encontrada');
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error(`Error al obtener la misión con ID ${id}:`, error);
    res.status(500).send('❌ Error al obtener la misión.');
  }
});

app.get('/admin/missions', authenticateToken, async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10; // Default limit for admin missions
  const offset = (page - 1) * limit;
  const searchTerm = req.query.search ? req.query.search.toLowerCase() : '';

  try {
    const client = await pool.connect();
    let whereClauses = [];
    let queryParams = [];
    let paramIndex = 1;

    if (searchTerm) {
      whereClauses.push(`(LOWER(name_es) LIKE $${paramIndex} OR LOWER(name_en) LIKE $${paramIndex})`);
      queryParams.push(`%${searchTerm}%`);
      paramIndex++;
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const totalQuery = `SELECT COUNT(*) FROM missions ${whereSql}`;
    const totalResult = await client.query(totalQuery, whereClauses.length > 0 ? queryParams : []);
    const total = parseInt(totalResult.rows[0].count, 10);

    const missionsQuery = `SELECT * FROM missions ${whereSql} ORDER BY date_start DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    const missionsParams = [...queryParams, limit, offset];
    const missionsResult = await client.query(missionsQuery, missionsParams);

    client.release();

    res.json({
      missions: missionsResult.rows,
      total: total,
      page,
      limit,
    });
  } catch (error) {
    console.error('Error al obtener todas las misiones para administración:', error);
    res.status(500).send('❌ Error al obtener misiones para administración.');
  }
});

app.post('/admin/missions', authenticateToken, async (req, res) => {
  const { name_es, name_en, type, status, date_start, date_end, summary_es, summary_en, content_es, content_en, image_file, sol, martian_month, martian_year } = req.body;
  try {
    const client = await pool.connect();
    const result = await client.query(
      'INSERT INTO missions (name_es, name_en, type, status, date_start, date_end, summary_es, summary_en, content_es, content_en, image_file, sol, martian_month, martian_year) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING *',
      [name_es, name_en, type, status, date_start, date_end, summary_es, summary_en, content_es, content_en, image_file, sol, martian_month, martian_year]
    );
    client.release();
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear una nueva misión:', error);
    res.status(500).send('❌ Error al crear la misión.');
  }
});

app.put('/admin/missions/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { name_es, name_en, type, status, date_start, date_end, summary_es, summary_en, content_es, content_en, image_file, sol, martian_month, martian_year } = req.body;
  try {
    const client = await pool.connect();
    const result = await client.query(
      'UPDATE missions SET name_es = $1, name_en = $2, type = $3, status = $4, date_start = $5, date_end = $6, summary_es = $7, summary_en = $8, content_es = $9, content_en = $10, image_file = $11, sol = $12, martian_month = $13, martian_year = $14 WHERE id = $15 RETURNING *',
      [name_es, name_en, type, status, date_start, date_end, summary_es, summary_en, content_es, content_en, image_file, sol, martian_month, martian_year, id]
    );
    client.release();
    if (result.rows.length === 0) {
      return res.status(404).send('Misión no encontrada');
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error(`Error al actualizar la misión con ID ${id}:`, error);
    res.status(500).send('❌ Error al actualizar la misión.');
  }
});

app.delete('/admin/missions/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const client = await pool.connect();
    const result = await client.query('DELETE FROM missions WHERE id = $1 RETURNING *', [id]);
    client.release();
    if (result.rows.length === 0) {
      return res.status(404).send('Misión no encontrada');
    }
    res.status(204).send();
  } catch (error) {
    console.error(`Error al eliminar la misión con ID ${id}:`, error);
    res.status(500).send('❌ Error al eliminar la misión.');
  }
});

// --- Eventos Endpoints ---



app.get('/api/events', async (req, res) => {
  const { startDate, endDate, mission_id, news_id } = req.query;

  try {
    const client = await pool.connect();
    let query = `
      SELECT
        e.*,
        m.name_es AS mission_name_es,
        m.name_en AS mission_name_en,
        n.title_es AS news_title_es,
        n.title_en AS news_title_en
      FROM
        eventos e
      LEFT JOIN
        missions m ON e.mission_id = m.id
      LEFT JOIN
        news n ON e.news_id = n.id
    `;
    const params = [];
    const whereClauses = [];
    let paramIndex = 1;

    if (startDate && endDate) {
      whereClauses.push(`e.event_datetime BETWEEN ${paramIndex} AND ${paramIndex + 1}`);
      params.push(startDate, endDate);
      paramIndex += 2;
    }
    if (mission_id) {
      whereClauses.push(`e.mission_id = $${paramIndex}`);
      params.push(mission_id);
      paramIndex++;
    }
    if (news_id) {
      whereClauses.push(`e.news_id = $${paramIndex}`);
      params.push(news_id);
      paramIndex++;
    }

    if (whereClauses.length > 0) {
      query += ' WHERE ' + whereClauses.join(' AND ');
    }

    query += ' ORDER BY e.event_datetime DESC';

    const result = await client.query(query, params);
    client.release();
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


app.post('/api/events', authenticateToken, async (req, res) => {
  const { titulo, event_datetime, tipo_evento, descripcion, mission_id, news_id, sol, martian_month, martian_year } = req.body;

  // Basic validation
  if (!titulo || !event_datetime || !tipo_evento) {
    return res.status(400).json({ error: 'titulo, event_datetime, and tipo_evento are required.' });
  }

  try {
    const client = await pool.connect();
    const result = await client.query(
      'INSERT INTO eventos (titulo, event_datetime, tipo_evento, descripcion, mission_id, news_id, sol, martian_month, martian_year) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
      [titulo, event_datetime, tipo_evento, descripcion, mission_id || null, news_id || null, sol || null, martian_month || null, martian_year || null] // Use null if not provided
    );
    client.release();
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/events/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { titulo, event_datetime, tipo_evento, descripcion, mission_id, news_id, sol, martian_month, martian_year } = req.body;

  if (!titulo || !event_datetime || !tipo_evento) {
    return res.status(400).json({ error: 'titulo, event_datetime, and tipo_evento are required.' });
  }

  try {
    const client = await pool.connect();
    const result = await client.query(
      'UPDATE eventos SET titulo = $1, event_datetime = $2, tipo_evento = $3, descripcion = $4, mission_id = $5, news_id = $6, sol = $7, martian_month = $8, martian_year = $9 WHERE id = $10 RETURNING *'
      , [titulo, event_datetime, tipo_evento, descripcion, mission_id || null, news_id || null, sol || null, martian_month || null, martian_year || null, id]
    );
    client.release();
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Evento no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error(`Error updating event with ID ${id}:`, error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/events/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const client = await pool.connect();
    const result = await client.query('DELETE FROM eventos WHERE id = $1 RETURNING *', [id]);
    client.release();
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Evento no encontrado' });
    }
    res.status(204).send();
  } catch (error) {
    console.error(`Error deleting event with ID ${id}:`, error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


app.get('/admin/test', authenticateToken, async (req, res) => {
  res.json({ message: `Bienvenido al área de administración, ${req.user.name}!` });
});

app.listen(port, () => {
  console.log(`Servidor backend escuchando en http://localhost:${port}`);
});