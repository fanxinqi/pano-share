export interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface Album {
  id: number;
  user_id: number;
  title: string;
  description?: string;
  cover_image?: string;
  is_public: boolean;
  share_token?: string;
  client_name?: string;
  client_phone?: string;
  client_address?: string;
  project_date?: string;
  project_value?: number;
  photo_count?: number;
  cover_thumb?: string;
  created_at: string;
  updated_at: string;
}

export interface Photo {
  id: number;
  album_id: number;
  filename: string;
  original_name: string;
  file_path: string;
  thumb_path: string;
  file_size: number;
  mime_type: string;
  width: number;
  height: number;
  sort_order: number;
  created_at: string;
}

export interface ShareData {
  id: number;
  title: string;
  description?: string;
  username: string;
  created_at: string;
}
