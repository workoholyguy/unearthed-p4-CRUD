import { pool } from "../config/database.js";

export const getGifts = async (req, res) => {
  try {
    const results = await pool.query("SELECT * FROM gifts ORDER BY id ASC");
    res.status(200).json(results.rows);
  } catch (err) {
    console.error("⚠️ Could not retrieve the gifts table", err);
    res.status(500).json({ error: err.message });
  }
};

export const getGiftById = async (req, res) => {
  try {
    const selectQuery = `
    SELECT id, name, pricepoint, audience, image, description, submittedby, submittedon
    FROM gifts
    WHERE id = $1
    `;
    const giftId = req.params.giftId;
    const results = await pool.query(selectQuery, [giftId]);
    if (results.rowCount === 0) {
      return res
        .status(404)
        .json({ error: `Gift with id ${giftId} not found` });
    }

    res.status(200).json(results.rows[0]);
  } catch (error) {
    console.error("We could not retrieve a gift by id:", error);
    res.status(500).json({ error: error.message });
  }
};

export const createGift = async (req, res) => {
  try {
    const {
      name,
      pricepoint,
      audience,
      image,
      description,
      submittedby,
      submittedon,
    } = req.body;

    const results = await pool.query(
      `
    INSERT INTO gifts (
      name,
      pricePoint,
      audience,
      image,
      description,
      submittedBy,
      submittedOn
    ) VALUES ($1, $2, $3, $4, $5, $6, $7) 
     RETURNING *
  `,
      [name, pricepoint, audience, image, description, submittedby, submittedon]
    );

    res.status(201).json(results.rows[0]);
  } catch (error) {
    res.status(409).json({ error: error.message });
  }
};

export const updateGift = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const {
      name,
      pricepoint,
      audience,
      image,
      description,
      submittedby,
      submittedon,
    } = req.body;

    const results = await pool.query(
      `
      UPDATE gifts SET name = $1, 
      pricepoint = $2, 
      audience = $3,
      image = $4,
      description = $5,
      submittedby = $6,
      submittedon = $7 
      WHERE id = $8
      RETURNING *
      `,
      [
        name,
        pricepoint,
        audience,
        image,
        description,
        submittedby,
        submittedon,
        id,
      ]
    );

    if (results.rowCount === 0) {
      return res.status(404).json({ error: `Gift with id ${id} not found` });
    }

    res.status(200).json(results.rows[0]);
  } catch (error) {
    res.status(409).json({ error: error.message });
  }
};

export const deleteGift = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const results = await pool.query(
      `
      DELETE FROM gifts WHERE id = $1`,
      [id]
    );

    res.status(200).json(results.rows[0]);
  } catch (error) {
    res.status(409).json({ error: error.message });
  }
};

// export default { getGifts, getGiftById, createGift, updateGift, deleteGift };
