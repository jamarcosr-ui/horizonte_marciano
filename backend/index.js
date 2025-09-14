require('dotenv').config();
const express = require('express');
const cors = require('cors'); // Importar el módulo cors
const { Pool } = require('pg'); // Usar Pool para PostgreSQL

const app = express();
app.use(cors()); // Usar el middleware de cors
app.use(express.json()); // Middleware para parsear JSON en el cuerpo de las peticiones
const port = 3001;

// Importar módulos de autenticación
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Clave secreta para JWT (¡En un entorno de producción, esto debería estar en una variable de entorno!)
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key'; // Consider using a strong, random key

// Usuario administrador de ejemplo (¡En un entorno de producción, esto debería venir de una base de datos!)
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || '$2b$10$JCO1VXU5qtCvo.CKOdOPJu3hRX57B3uq1FC3bbbX8OFqCCBzMxFR2'; // Hashed 'password';

// Configuración de la conexión a la base de datos PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  ssl: { // Supabase requiere SSL
    rejectUnauthorized: false,
  },
});

// Ruta principal para probar la conexión
app.get('/', async (req, res) => {
  try {
    // Intentar obtener una conexión del pool
    const client = await pool.connect();
    console.log('Conexión a la base de datos PostgreSQL exitosa.');
    client.release(); // Liberar la conexión
    res.send('✅ Conexión a la base de datos PostgreSQL exitosa.');
  } catch (error) {
    console.error('Error al conectar a la base de datos PostgreSQL:', error);
    res.status(500).send('❌ Error al conectar a la base de datos PostgreSQL.');
  }
});

// Middleware para verificar el token JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) return res.sendStatus(401); // Si no hay token, acceso no autorizado

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403); // Si el token no es válido, acceso prohibido
    req.user = user;
    next(); // Pasar al siguiente middleware/ruta
  });
}

// Ruta de login para administradores
app.post('/auth/login', async (req, res) => {
  const { username, password } = req.body;
  console.log('Login attempt:', { username, password: '***' }); // Log username, hide password
  console.log('Expected username:', ADMIN_USERNAME);
  console.log('Expected password hash:', ADMIN_PASSWORD_HASH);

  if (username !== ADMIN_USERNAME) {
    console.log('Invalid username provided:', username);
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }

  const isPasswordValid = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
  console.log('Password comparison result:', isPasswordValid);

  if (!isPasswordValid) {
    console.log('Invalid password provided for user:', username);
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }

  // Si las credenciales son válidas, generar un token JWT
  const user = { name: ADMIN_USERNAME }; // En un caso real, aquí iría el ID de usuario, roles, etc.
  const accessToken = jwt.sign(user, JWT_SECRET, { expiresIn: '1h' }); // Token expira en 1 hora
  res.json({ accessToken });
});

// Nueva ruta para obtener noticias con paginación, búsqueda y filtrado por tags
app.get('/news', async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 9; // Default a 9 noticias por página
  const offset = (page - 1) * limit;
  const searchTerm = req.query.search ? req.query.search.toLowerCase() : '';
  const tagFilter = req.query.tag ? req.query.tag.toLowerCase() : '';

  try {
    const client = await pool.connect();
    let whereClauses = [];
    let queryParams = [];
    let paramIndex = 1;

    if (searchTerm) {
      whereClauses.push(`(LOWER(title_es) LIKE ${paramIndex} OR LOWER(title_en) LIKE ${paramIndex} OR LOWER(content_es) LIKE ${paramIndex} OR LOWER(content_en) LIKE ${paramIndex})`);
      queryParams.push(`%${searchTerm}%`);
      paramIndex++;
    }

    if (tagFilter && tagFilter !== 'todas') { // 'todas' is a special case for no tag filter
      whereClauses.push(`${paramIndex} = ANY(tags)`);
      queryParams.push(tagFilter);
      paramIndex++;
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const newsQuery = `SELECT * FROM news ${whereSql} ORDER BY date DESC LIMIT ${paramIndex} OFFSET ${paramIndex + 1}`;
    queryParams.push(limit, offset);

    const totalQuery = `SELECT COUNT(*) FROM news ${whereSql}`;
    const totalQueryParams = queryParams.slice(0, queryParams.length - 2); // Remove limit and offset for total count

    const newsResult = await client.query(newsQuery, queryParams);
    const totalResult = await client.query(totalQuery, totalQueryParams);

    client.release();

    res.json({
      news: newsResult.rows,
      total: parseInt(totalResult.rows[0].count, 10),
      page,
      limit,
    });
  } catch (error) {
    console.error('Error al obtener noticias con búsqueda/filtro:', error);
    res.status(500).send('❌ Error al obtener noticias.');
  }
});

// Nueva ruta para obtener todas las etiquetas de noticias únicas
app.get('/news/tags', async (req, res) => {
  const tags = ["Todas", "Misiones", "Clima", "Tecnología", "Ciencia"];
  res.json(tags);
});

// Nueva ruta para obtener una noticia por su ID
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

// Rutas de administración para noticias (protegidas)
// Obtener todas las noticias (para administración, sin paginación o con paginación diferente)
app.get('/admin/news', authenticateToken, async (req, res) => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT * FROM news ORDER BY date DESC');
    client.release();
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener todas las noticias para administración:', error);
    res.status(500).send('❌ Error al obtener noticias para administración.');
  }
});

// Crear una nueva noticia
app.post('/admin/news', authenticateToken, async (req, res) => {
  const { title_es, title_en, content_es, content_en, image_url, date, tags, show_on_timeline } = req.body;
  try {
    const client = await pool.connect();
    const result = await client.query(
      'INSERT INTO news (title_es, title_en, content_es, content_en, image_url, date, tags, show_on_timeline) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [title_es, title_en, content_es, content_en, image_url, date, tags, show_on_timeline]
    );
    client.release();
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear una nueva noticia:', error);
    res.status(500).send('❌ Error al crear la noticia.');
  }
});

// Actualizar una noticia existente
app.put('/admin/news/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title_es, title_en, content_es, content_en, image_url, date, tags, show_on_timeline } = req.body;
  try {
    const client = await pool.connect();
    const result = await client.query(
      'UPDATE news SET title_es = $1, title_en = $2, content_es = $3, content_en = $4, image_url = $5, date = $6, tags = $7, show_on_timeline = $8 WHERE id = $9 RETURNING *',
      [title_es, title_en, content_es, content_en, image_url, date, tags, show_on_timeline, id]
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

// Eliminar una noticia
app.delete('/admin/news/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const client = await pool.connect();
    const result = await client.query('DELETE FROM news WHERE id = $1 RETURNING *', [id]);
    client.release();
    if (result.rows.length === 0) {
      return res.status(404).send('Noticia no encontrada');
    }
    res.status(204).send(); // No Content
  } catch (error) {
    console.error(`Error al eliminar la noticia con ID ${id}:`, error);
    res.status(500).send('❌ Error al eliminar la noticia.');
  }
});

// Nueva ruta para obtener misiones con paginación y búsqueda
app.get('/missions', async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 9; // Default a 9 misiones por página
  const offset = (page - 1) * limit;
  const searchTerm = req.query.search ? req.query.search.toLowerCase() : '';

  try {
    const client = await pool.connect();
    let whereClauses = [];
    let queryParams = [];
    let paramIndex = 1;

    if (searchTerm) {
      whereClauses.push(`(LOWER(name_es) LIKE ${paramIndex} OR LOWER(name_en) LIKE ${paramIndex} OR LOWER(description_es) LIKE ${paramIndex} OR LOWER(description_en) LIKE ${paramIndex})`);
      queryParams.push(`%${searchTerm}%`);
      paramIndex++;
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const missionsQuery = `SELECT * FROM missions ${whereSql} ORDER BY date_start DESC LIMIT ${paramIndex} OFFSET ${paramIndex + 1}`;
    queryParams.push(limit, offset);

    const totalQuery = `SELECT COUNT(*) FROM missions ${whereSql}`;
    const totalQueryParams = queryParams.slice(0, queryParams.length - 2); // Remove limit and offset for total count

    const missionsResult = await client.query(missionsQuery, queryParams);
    const totalResult = await client.query(totalQuery, totalQueryParams);

    client.release();

    res.json({
      missions: missionsResult.rows,
      total: parseInt(totalResult.rows[0].count, 10),
      page,
      limit,
    });
  } catch (error) {
    console.error('Error al obtener misiones con búsqueda:', error);
    res.status(500).send('❌ Error al obtener misiones.');
  }
});

// Nueva ruta para obtener una misión por su ID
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

// Rutas de administración para misiones (protegidas)
// Obtener todas las misiones (para administración)
app.get('/admin/missions', authenticateToken, async (req, res) => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT * FROM missions ORDER BY date_start DESC');
    client.release();
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener todas las misiones para administración:', error);
    res.status(500).send('❌ Error al obtener misiones para administración.');
  }
});

// Crear una nueva misión
app.post('/admin/missions', authenticateToken, async (req, res) => {
  const { name_es, name_en, description_es, description_en, image_url, date_start, date_end, status, show_on_timeline } = req.body;
  try {
    const client = await pool.connect();
    const result = await client.query(
      'INSERT INTO missions (name_es, name_en, description_es, description_en, image_url, date_start, date_end, status, show_on_timeline) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
      [name_es, name_en, description_es, description_en, image_url, date_start, date_end, status, show_on_timeline]
    );
    client.release();
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear una nueva misión:', error);
    res.status(500).send('❌ Error al crear la misión.');
  }
});

// Actualizar una misión existente
app.put('/admin/missions/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { name_es, name_en, description_es, description_en, image_url, date_start, date_end, status, show_on_timeline } = req.body;
  try {
    const client = await pool.connect();
    const result = await client.query(
      'UPDATE missions SET name_es = $1, name_en = $2, description_es = $3, description_en = $4, image_url = $5, date_start = $6, date_end = $7, status = $8, show_on_timeline = $9 WHERE id = $10 RETURNING *',
      [name_es, name_en, description_es, description_en, image_url, date_start, date_end, status, show_on_timeline, id]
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

// Eliminar una misión
app.delete('/admin/missions/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const client = await pool.connect();
    const result = await client.query('DELETE FROM missions WHERE id = $1 RETURNING *', [id]);
    client.release();
    if (result.rows.length === 0) {
      return res.status(404).send('Misión no encontrada');
    }
    res.status(204).send(); // No Content
  } catch (error) {
    console.error(`Error al eliminar la misión con ID ${id}:`, error);
    res.status(500).send('❌ Error al eliminar la misión.');
  }
});

// Nueva ruta para obtener datos de la cronología
app.get('/timeline', async (req, res) => {
  try {
    const client = await pool.connect();

    // Fetch news items for timeline
    const newsQuery = await client.query(
      `SELECT id, title_es, title_en, date as sort_date, sol, martian_month, martian_year
       FROM news
       WHERE show_on_timeline = TRUE`
    );
    const newsItems = newsQuery.rows.map(item => ({ ...item, type: 'news' }));

    // Fetch mission items for timeline
    const missionsQuery = await client.query(
      `SELECT id, name_es as title_es, name_en as title_en, date_start as sort_date, sol, martian_month, martian_year
       FROM missions
       WHERE show_on_timeline = TRUE`
    );
    const missionItems = missionsQuery.rows.map(item => ({ ...item, type: 'mission' }));

    client.release();

    // Combine and sort all timeline items
    const timelineItems = [...newsItems, ...missionItems].sort((a, b) => {
      // Ensure dates are treated as Date objects for comparison
      return new Date(a.sort_date) - new Date(b.sort_date); // Sort ascending by date for timeline
    });

    res.json(timelineItems);
  } catch (err) {
    console.error('Error fetching timeline data:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Ruta de ejemplo protegida
app.get('/admin/test', authenticateToken, (req, res) => {
  res.json({ message: `Bienvenido al área de administración, ${req.user.name}!` });
});

app.listen(port, () => {
  console.log(`Servidor backend escuchando en http://localhost:${port}`);
});