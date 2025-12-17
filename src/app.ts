import express from "express";
import { env } from "./config/index.js";
import { client, ensureSchema } from "./db.js";
import { v4 as uuidv4 } from "uuid";

const app = express();
const PORT = env.PORT || 4000;

app.use(express.json());

const TABLE = `${env.CASSANDRA_KEYSPACE}.messages`;

// POST /messages — створити повідомлення
app.post("/messages", async (req, res) => {
  try {
    const { username, content } = req.body;
    if (!username || !content)
      return res.status(400).json({ error: "username and content required" });

    const id = uuidv4();
    const createdAt = new Date();

    const query = `INSERT INTO ${TABLE} (id, username, content, created_at) VALUES (?, ?, ?, ?)`;
    const params = [id, username, content, createdAt];
    await client.execute(query, params, { prepare: true });

    return res
      .status(201)
      .json({ id, username, content, created_at: createdAt });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "internal_error" });
  }
});

// GET /messages — отримати список (LIMIT для обмеження)`
app.get("/messages", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string, 10) || 100;
    const query = `SELECT id, username, content, created_at FROM ${TABLE} LIMIT ?`;
    const result = await client.execute(query, [limit], { prepare: true });
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "internal_error" });
  }
});

// GET /messages/:id
app.get("/messages/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const query = `SELECT id, username, content, created_at FROM ${TABLE} WHERE id = ?`;
    const result = await client.execute(query, [id], { prepare: true });
    if (result.rowLength === 0)
      return res.status(404).json({ error: "not_found" });
    return res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "internal_error" });
  }
});

// DELETE /messages/:id
app.delete("/messages/:id", async (req, res) => {
  try {
    const id = req.params.id;
    await client.execute(`DELETE FROM ${TABLE} WHERE id = ?`, [id], {
      prepare: true,
    });
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "internal_error" });
  }
});

async function start() {
  await ensureSchema();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}/`);
  });
}

start();
