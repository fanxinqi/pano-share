# 数据库设计

## 表结构

### users 用户表
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### albums 全景照片组表
```sql
CREATE TABLE albums (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  cover_image VARCHAR(255),
  is_public BOOLEAN DEFAULT FALSE,
  share_token VARCHAR(64) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### photos 照片表
```sql
CREATE TABLE photos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  album_id INT NOT NULL,
  filename VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  thumb_path VARCHAR(255),
  file_size INT NOT NULL,
  mime_type VARCHAR(100),
  width INT,
  height INT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE
);
```

### shares 分享表
```sql
CREATE TABLE shares (
  id INT PRIMARY KEY AUTO_INCREMENT,
  album_id INT NOT NULL,
  share_token VARCHAR(64) UNIQUE NOT NULL,
  view_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE
);
```

## 索引

```sql
-- 用户表索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);

-- 全景照片组表索引
CREATE INDEX idx_albums_user_id ON albums(user_id);
CREATE INDEX idx_albums_share_token ON albums(share_token);

-- 照片表索引
CREATE INDEX idx_photos_album_id ON photos(album_id);
CREATE INDEX idx_photos_sort ON photos(album_id, sort_order);

-- 分享表索引
CREATE INDEX idx_shares_token ON shares(share_token);
```
