import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import { Album } from '../types';
import './AlbumsPage.css';

const AlbumsPage: React.FC = () => {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newAlbum, setNewAlbum] = useState({
    title: '',
    description: '',
    clientName: '',
    clientPhone: '',
    clientAddress: '',
    projectDate: '',
    projectValue: ''
  });
  const [error, setError] = useState('');

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchAlbums();
  }, []);

  const fetchAlbums = async () => {
    try {
      const response = await api.get('/albums');
      setAlbums(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.error || '获取相册列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const response = await api.post('/albums', newAlbum);
      setAlbums([response.data.data, ...albums]);
      setShowCreateModal(false);
      setNewAlbum({
        title: '',
        description: '',
        clientName: '',
        clientPhone: '',
        clientAddress: '',
        projectDate: '',
        projectValue: ''
      });
    } catch (err: any) {
      setError(err.response?.data?.error || '创建相册失败');
    }
  };

  const handleDeleteAlbum = async (id: number) => {
    if (!confirm('确定要删除这个相册吗？这将同时删除所有照片。')) return;

    try {
      await api.delete(`/albums/${id}`);
      setAlbums(albums.filter(a => a.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error || '删除失败');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN');
  };

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  return (
    <div className="albums-container">
      <header className="albums-header">
        <div className="header-content">
          <h1>📸 我的全景相册</h1>
          <div className="user-info">
            <span>欢迎，{user?.username}</span>
            <button onClick={logout} className="logout-btn">退出登录</button>
          </div>
        </div>
      </header>

      <div className="albums-actions">
        <button className="create-btn" onClick={() => setShowCreateModal(true)}>
          + 创建新相册
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {albums.length === 0 ? (
        <div className="empty-state">
          <p>您还没有任何相册</p>
          <button onClick={() => setShowCreateModal(true)}>创建第一个相册</button>
        </div>
      ) : (
        <div className="albums-grid">
          {albums.map((album) => (
            <div key={album.id} className="album-card" onClick={() => navigate(`/album/${album.id}`)}>
              <div className="album-cover">
                {album.cover_thumb ? (
                  <img src={`http://localhost:3000/${album.cover_thumb}`} alt={album.title} />
                ) : (
                  <div className="no-cover">🖼️</div>
                )}
              </div>
              <div className="album-info">
                <h3>{album.title}</h3>
                <p className="album-count">{album.photo_count || 0}张照片</p>
                <p className="album-date">{formatDate(album.updated_at)}</p>
                <button
                  className="delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteAlbum(album.id);
                  }}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleCreateAlbum}>

              <div className="form-section">
                <h3>📷 基本信息</h3>
                <div className="form-group">
                  <label>相册标题 *</label>
                  <input
                    type="text"
                    value={newAlbum.title}
                    onChange={(e) => setNewAlbum({ ...newAlbum, title: e.target.value })}
                    required
                    placeholder="请输入相册标题"
                  />
                </div>
                <div className="form-group">
                  <label>相册描述</label>
                  <textarea
                    value={newAlbum.description}
                    onChange={(e) => setNewAlbum({ ...newAlbum, description: e.target.value })}
                    placeholder="请输入相册描述"
                    rows={3}
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>👤 客户信息</h3>
                <div className="form-group">
                  <label>客户姓名</label>
                  <input
                    type="text"
                    value={newAlbum.clientName}
                    onChange={(e) => setNewAlbum({ ...newAlbum, clientName: e.target.value })}
                    placeholder="请输入客户姓名"
                  />
                </div>
                <div className="form-group">
                  <label>客户手机号</label>
                  <input
                    type="tel"
                    value={newAlbum.clientPhone}
                    onChange={(e) => setNewAlbum({ ...newAlbum, clientPhone: e.target.value })}
                    placeholder="请输入客户手机号"
                  />
                </div>
                <div className="form-group">
                  <label>客户地址</label>
                  <textarea
                    value={newAlbum.clientAddress}
                    onChange={(e) => setNewAlbum({ ...newAlbum, clientAddress: e.target.value })}
                    placeholder="请输入客户地址"
                    rows={2}
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>📅 项目信息</h3>
                <div className="form-group">
                  <label>项目日期</label>
                  <input
                    type="date"
                    value={newAlbum.projectDate}
                    onChange={(e) => setNewAlbum({ ...newAlbum, projectDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>项目金额（元）</label>
                  <input
                    type="number"
                    value={newAlbum.projectValue}
                    onChange={(e) => setNewAlbum({ ...newAlbum, projectValue: e.target.value })}
                    placeholder="请输入项目金额"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" onClick={() => setShowCreateModal(false)}>取消</button>
                <button type="submit">创建</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlbumsPage;
