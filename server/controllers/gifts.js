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
