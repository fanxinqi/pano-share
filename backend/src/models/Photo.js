const pool = require('../config/database');

class Photo {
  static async findByAlbumId(albumId) {
    const [rows] = await pool.execute(
      'SELECT * FROM photos WHERE album_id = ? ORDER BY sort_order ASC, id ASC',
      [albumId]
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM photos WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async create(albumId, photoData) {
    const {
      filename,
      originalName,
      filePath,
      thumbPath,
      fileSize,
      mimeType,
      width,
      height
    } = photoData;

    const [result] = await pool.execute(
      `INSERT INTO photos
      (album_id, filename, original_name, file_path, thumb_path, file_size, mime_type, width, height)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [albumId, filename, originalName, filePath, thumbPath, fileSize, mimeType, width, height]
    );
    return this.findById(result.insertId);
  }

  static async delete(id, albumId) {
    const [result] = await pool.execute(
      'DELETE FROM photos WHERE id = ? AND album_id = ?',
      [id, albumId]
    );
    return result.affectedRows > 0;
  }

  static async getMaxSortOrder(albumId) {
    const [rows] = await pool.execute(
      'SELECT MAX(sort_order) as max_order FROM photos WHERE album_id = ?',
      [albumId]
    );
    return rows[0].max_order || 0;
  }
}

module.exports = Photo;
