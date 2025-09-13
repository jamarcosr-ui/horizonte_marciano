require('dotenv').config();
const express = require('express');
const cors = require('cors'); // Importar el módulo cors
const { Pool } = require('pg'); // Usar Pool para PostgreSQL

const app = express();
app.use(cors()); // Usar el middleware de cors
const port = 3001;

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

// Nueva ruta para obtener noticias con paginación
app.get('/news', async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 9; // Default a 9 noticias por página
  const offset = (page - 1) * limit;

  try {
    const client = await pool.connect();
    const newsQuery = 'SELECT * FROM news ORDER BY date DESC LIMIT $1 OFFSET $2';
    const totalQuery = 'SELECT COUNT(*) FROM news';

    const newsResult = await client.query(newsQuery, [limit, offset]);
    const totalResult = await client.query(totalQuery);

    client.release();

    res.json({
      news: newsResult.rows,
      total: parseInt(totalResult.rows[0].count, 10),
      page,
      limit,
    });
  } catch (error) {
    console.error('Error al obtener noticias:', error);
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

// Nueva ruta para obtener misiones con paginación
app.get('/missions', async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 9; // Default a 9 misiones por página
  const offset = (page - 1) * limit;

  try {
    const client = await pool.connect();
    const missionsQuery = 'SELECT * FROM missions ORDER BY date_start DESC LIMIT $1 OFFSET $2';
    const totalQuery = 'SELECT COUNT(*) FROM missions';

    const missionsResult = await client.query(missionsQuery, [limit, offset]);
    const totalResult = await client.query(totalQuery);

    client.release();

    res.json({
      missions: missionsResult.rows,
      total: parseInt(totalResult.rows[0].count, 10),
      page,
      limit,
    });
  } catch (error) {
    console.error('Error al obtener misiones:', error);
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

app.listen(port, () => {
  console.log(`Servidor backend escuchando en http://localhost:${port}`);
});