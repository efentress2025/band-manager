import express from "express";
import cors from "cors";
import pool from "./db";

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 3000;

app.get("/", (req, res) => {
  res.send("Band Manager API is running!");
});

app.get("/songs", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM songs");

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to retrieve songs",
    });
  }
});

app.post("/songs", async (req, res) => {
  try {
    const { title, status, key = null, bpm = null } = req.body ?? {};

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 255
    ) {
      return res.status(400).json({
        message: "Invalid song title",
      });
    }

    if (
      typeof status !== "string" ||
      !status.trim() ||
      status.trim().length > 50
    ) {
      return res.status(400).json({
        message: "Invalid song status",
      });
    }

    if (key !== null && (typeof key !== "string" || key.trim().length > 20)) {
      return res.status(400).json({
        message: "Invalid musical key",
      });
    }

    if (bpm !== null && (!Number.isInteger(bpm) || bpm < 1 || bpm > 400)) {
      return res.status(400).json({
        message: "Invalid BPM",
      });
    }

    const result = await pool.query(
      `INSERT INTO songs (title, status, key, bpm)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [title.trim(), status.trim(), key?.trim() || null, bpm],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create song",
    });
  }
});

app.delete("/songs/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
      return res.status(400).json({
        message: "Invalid song ID",
      });
    }

    const result = await pool.query("DELETE FROM songs WHERE id = $1", [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Song not found",
      });
    }

    res.status(204).send();
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete song",
    });
  }
});

app.patch("/songs/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
      return res.status(400).json({
        message: "Invalid song ID",
      });
    }

    const { title } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 255
    ) {
      return res.status(400).json({
        message: "Invalid song title",
      });
    }

    const result = await pool.query(
      `UPDATE songs
       SET title = $1
       WHERE id = $2
       RETURNING *`,
      [title.trim(), id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Song not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update song",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
