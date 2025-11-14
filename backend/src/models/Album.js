const pool = require('../config/database');

class Album {
  static async findByUserId(userId) {
    const [rows] = await pool.execute(
      `SELECT a.*,
        COUNT(p.id) as photo_count,
        MAX(p.thumb_path) as cover_thumb
      FROM albums a
      LEFT JOIN photos p ON a.id = p.album_id
      WHERE a.user_id = ?
      GROUP BY a.id
      ORDER BY a.updated_at DESC`,
      [userId]
    );
    return rows;
  }

  static async findById(id, userId = null) {
    let query = 'SELECT * FROM albums WHERE id = ?';
    let params = [id];

    if (userId) {
      query += ' AND user_id = ?';
      params.push(userId);
    }

    const [rows] = await pool.execute(query, params);
    return rows[0];
  }

  static async create({ userId, title, description, clientName, clientPhone, clientAddress, projectDate, projectValue }) {
    const [result] = await pool.execute(
      `INSERT INTO albums (user_id, title, description, client_name, client_phone, client_address, project_date, project_value)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, title, description, clientName, clientPhone, clientAddress, projectDate, projectValue]
    );
    return this.findById(result.insertId);
  }

  static async update(id, { title, description, clientName, clientPhone, clientAddress, projectDate, projectValue }) {
    await pool.execute(
      `UPDATE albums
       SET title = ?, description = ?, client_name = ?, client_phone = ?, client_address = ?, project_date = ?, project_value = ?
       WHERE id = ?`,
      [title, description, clientName, clientPhone, clientAddress, projectDate, projectValue, id]
    );
    return this.findById(id);
  }

  static async delete(id, userId) {
    const [result] = await pool.execute(
      'DELETE FROM albums WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  }

  static async setShareToken(id, shareToken) {
    await pool.execute(
      'UPDATE albums SET share_token = ?, is_public = TRUE WHERE id = ?',
      [shareToken, id]
    );
    return this.findById(id);
  }

  static async removeShareToken(id) {
    await pool.execute(
      'UPDATE albums SET share_token = NULL, is_public = FALSE WHERE id = ?',
      [id]
    );
    return this.findById(id);
  }

  static async findByShareToken(shareToken) {
    const [rows] = await pool.execute(
      `SELECT a.*, u.username, u.email
      FROM albums a
      JOIN users u ON a.user_id = u.id
      WHERE a.share_token = ? AND a.is_public = TRUE`,
      [shareToken]
    );
    return rows[0];
  }
}

module.exports = Album;
