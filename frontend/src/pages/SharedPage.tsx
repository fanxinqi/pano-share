import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { ShareData, Photo } from '../types';
import PanoramaViewer from '../components/PanoramaViewer';
import './SharedPage.css';

const SharedPage: React.FC = () => {
  const { shareToken } = useParams<{ shareToken: string }>();

  const [shareData, setShareData] = useState<ShareData | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showViewer, setShowViewer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (shareToken) {
      fetchSharedData();
    }
  }, [shareToken]);

  const fetchSharedData = async () => {
    try {
      const albumResponse = await api.get(`/share/${shareToken}`);
      setShareData(albumResponse.data.data);

      const photosResponse = await api.get(`/albums/${albumResponse.data.data.id}/photos`);
      setPhotos(photosResponse.data.data);

      // 确保不会自动打开预览模式
      setShowViewer(false);
    } catch (err: any) {
      setError(err.response?.data?.error || '获取分享内容失败');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  if (error) {
    return (
      <div className="shared-container">
        <div className="error-state">
          <h2>😵 链接无效</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="shared-container">
      <header className="shared-header">
        <h1>📸 {shareData?.title}</h1>
        <p className="shared-by">由 {shareData?.username} 分享</p>
        {shareData?.description && <p className="shared-desc">{shareData.description}</p>}
      </header>

      {photos.length === 0 ? (
        <div className="empty-state">
          <p>这个相册还没有照片</p>
        </div>
      ) : (
        <>
          <div className="photos-grid">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="photo-card"
                onClick={() => {
                  setCurrentPhotoIndex(photos.findIndex(p => p.id === photo.id));
                  setShowViewer(true);
                }}
              >
                <img
                  src={`http://localhost:3000/${photo.thumb_path}`}
                  alt={decodeURIComponent(escape(photo.original_name))}
                />
              </div>
            ))}
          </div>

          {showViewer && (
            <div className="viewer-overlay" onClick={() => setShowViewer(false)}>
              <div className="viewer-container" onClick={(e) => e.stopPropagation()}>
                <PanoramaViewer
                  imageUrl={`http://localhost:3000/${photos[currentPhotoIndex].file_path}`}
                />
                <div className="viewer-controls">
                  <button
                    className="nav-btn"
                    onClick={() => setCurrentPhotoIndex(Math.max(0, currentPhotoIndex - 1))}
                    disabled={currentPhotoIndex === 0}
                  >
                    ←
                  </button>
                  <span>{currentPhotoIndex + 1} / {photos.length}</span>
                  <button
                    className="nav-btn"
                    onClick={() => setCurrentPhotoIndex(Math.min(photos.length - 1, currentPhotoIndex + 1))}
                    disabled={currentPhotoIndex === photos.length - 1}
                  >
                    →
                  </button>
                </div>
                <button className="close-btn" onClick={() => setShowViewer(false)}>
                  ✕
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SharedPage;
