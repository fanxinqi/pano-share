import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Album, Photo } from '../types';
import PanoramaViewer from '../components/PanoramaViewer';
import ThumbnailList from '../components/ThumbnailList';
import UsageInstructions from '../components/UsageInstructions';
import './AlbumDetailPage.css';

const AlbumDetailPage: React.FC = () => {
  const { albumId } = useParams<{ albumId: string }>();
  const navigate = useNavigate();

  const [album, setAlbum] = useState<Album | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showViewer, setShowViewer] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [uploadingFiles, setUploadingFiles] = useState<Map<string, {
    file: File;
    progress: number;
    status: 'pending' | 'uploading' | 'success' | 'error';
    error?: string;
  }>>(new Map());

  useEffect(() => {
    if (albumId) {
      fetchAlbumData();
    }
  }, [albumId]);

  const fetchAlbumData = async () => {
    try {
      const albumResponse = await api.get(`/albums/${albumId}`);
      setAlbum(albumResponse.data.data);

      const photosResponse = await api.get(`/albums/${albumId}/photos`);
      setPhotos(photosResponse.data.data);
    } catch (err) {
      alert('获取相册信息失败');
      navigate('/');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Initialize upload states for all files
    const newUploadingFiles = new Map(uploadingFiles);
    files.forEach((file) => {
      const fileId = `${file.name}-${Date.now()}-${Math.random()}`;
      newUploadingFiles.set(fileId, {
        file,
        progress: 0,
        status: 'pending'
      });
    });
    setUploadingFiles(newUploadingFiles);

    // Upload files sequentially
    for (const [fileId, fileInfo] of newUploadingFiles.entries()) {
      if (fileInfo.status === 'pending') {
        await uploadSingleFile(fileId, fileInfo.file);
      }
    }

    // Refresh photos list
    await fetchAlbumData();

    // Clear input and reset
    e.target.value = '';
    setTimeout(() => {
      setUploadingFiles(new Map());
    }, 2000);
  };

  const uploadSingleFile = async (fileId: string, file: File) => {
    // Update status to uploading
    setUploadingFiles(prev => {
      const updated = new Map(prev);
      updated.set(fileId, { ...updated.get(fileId)!, status: 'uploading', progress: 0 });
      return updated;
    });

    const formData = new FormData();
    formData.append('photo', file);

    try {
      await api.post(`/albums/${albumId}/photos`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const progress = progressEvent.total
            ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
            : 0;
          setUploadingFiles(prev => {
            const updated = new Map(prev);
            updated.set(fileId, { ...updated.get(fileId)!, progress });
            return updated;
          });
        }
      });

      // Update status to success
      setUploadingFiles(prev => {
        const updated = new Map(prev);
        updated.set(fileId, { ...updated.get(fileId)!, status: 'success', progress: 100 });
        return updated;
      });
    } catch (err: any) {
      // Update status to error
      setUploadingFiles(prev => {
        const updated = new Map(prev);
        updated.set(fileId, {
          ...updated.get(fileId)!,
          status: 'error',
          error: err.response?.data?.error || '上传失败'
        });
        return updated;
      });
    }
  };

  const cancelUpload = (fileId: string) => {
    setUploadingFiles(prev => {
      const updated = new Map(prev);
      updated.delete(fileId);
      return updated;
    });
  };

  const isUploading = uploadingFiles.size > 0;

  const handleDeletePhoto = async (photoId: number) => {
    if (!confirm('确定要删除这张照片吗？')) return;

    try {
      await api.delete(`/photos/${photoId}`, {
        params: { albumId }
      });
      setPhotos(photos.filter(p => p.id !== photoId));
    } catch (err: any) {
      alert(err.response?.data?.error || '删除失败');
    }
  };

  const handleGenerateShareLink = async () => {
    try {
      const response = await api.post(`/albums/${albumId}/share`);
      setShareUrl(response.data.data.shareUrl);
    } catch (err: any) {
      alert(err.response?.data?.error || '生成分享链接失败');
    }
  };

  const revokeShareLink = async () => {
    try {
      await api.delete(`/albums/${albumId}/share`);
      setShareUrl('');
    } catch (err: any) {
      alert(err.response?.data?.error || '撤销分享链接失败');
    }
  };

  const copyShareUrl = async () => {
    if (shareUrl) {
      await navigator.clipboard.writeText(shareUrl);
      alert('分享链接已复制到剪贴板');
    }
  };

  return (
    <div className="album-detail-container">
      <header className="album-detail-header">
        <button className="back-btn" onClick={() => navigate('/')}>← 返回</button>
        <h1>{album?.title}</h1>
        {album?.description && <p>{album.description}</p>}
      </header>

      <div className="album-actions">
        <label className="upload-btn">
          {isUploading ? '上传中...' : '+ 上传照片'}
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileUpload}
            disabled={isUploading}
            style={{ display: 'none' }}
          />
        </label>

        <button className="share-btn" onClick={shareUrl ? revokeShareLink : handleGenerateShareLink}>
          {shareUrl ? '撤销分享' : '生成分享链接'}
        </button>

        {shareUrl && (
          <div className="share-link">
            <input type="text" value={shareUrl} readOnly />
            <button onClick={copyShareUrl}>复制</button>
          </div>
        )}
      </div>

      {/* Upload progress */}
      {isUploading && (
        <div className="upload-progress-container">
          <h3>📤 上传进度</h3>
          <div className="upload-progress-list">
            {Array.from(uploadingFiles.entries()).map(([fileId, fileInfo]) => (
              <div key={fileId} className={`upload-progress-item ${fileInfo.status}`}>
                <div className="upload-file-info">
                  <span className="upload-file-name">{fileInfo.file.name}</span>
                  <span className="upload-file-size">
                    ({(fileInfo.file.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>
                <div className="upload-progress-bar">
                  <div
                    className="upload-progress-fill"
                    style={{ width: `${fileInfo.progress}%` }}
                  />
                </div>
                <div className="upload-status">
                  {fileInfo.status === 'pending' && <span>⏳ 等待中</span>}
                  {fileInfo.status === 'uploading' && <span>📤 {fileInfo.progress}%</span>}
                  {fileInfo.status === 'success' && <span>✅ 上传成功</span>}
                  {fileInfo.status === 'error' && (
                    <span>
                      ❌ {fileInfo.error}
                      <button
                        className="retry-btn"
                        onClick={() => uploadSingleFile(fileId, fileInfo.file)}
                      >
                        重试
                      </button>
                    </span>
                  )}
                </div>
                {fileInfo.status !== 'success' && (
                  <button
                    className="cancel-btn"
                    onClick={() => cancelUpload(fileId)}
                    title="取消"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {photos.length === 0 ? (
        <div className="empty-state">
          <p>相册还没有照片</p>
          <label className="upload-btn">
            上传第一张照片
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileUpload}
              disabled={isUploading}
            />
          </label>
        </div>
      ) : (
        <>
          <div className="photos-grid">
            {photos.map((photo) => (
              <div key={photo.id} className="photo-card">
                <img
                  src={`http://localhost:3000/${photo.thumb_path}`}
                  alt={decodeURIComponent(escape(photo.original_name))}
                  onClick={() => {
                    setCurrentPhotoIndex(photos.findIndex(p => p.id === photo.id));
                    setShowViewer(true);
                  }}
                />
                <button
                  className="delete-btn"
                  onClick={() => handleDeletePhoto(photo.id)}
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>

          {showViewer && (
            <div className="viewer-overlay" onClick={() => setShowViewer(false)}>
              <div className="viewer-container" onClick={(e) => e.stopPropagation()}>
                <PanoramaViewer
                  imageUrl={`http://localhost:3000/${photos[currentPhotoIndex].file_path}`}
                />

                {/* Top controls */}
                <div className="viewer-top-controls">
                  <button
                    className="instructions-btn"
                    onClick={() => setShowInstructions(true)}
                    title="使用说明"
                  >
                    📖
                  </button>
                  <button className="close-btn" onClick={() => setShowViewer(false)}>
                    ✕
                  </button>
                </div>

                {/* Thumbnail list at bottom */}
                <ThumbnailList
                  photos={photos}
                  currentIndex={currentPhotoIndex}
                  onSelectPhoto={setCurrentPhotoIndex}
                />
              </div>

              {/* Usage Instructions Modal */}
              <UsageInstructions
                isVisible={showInstructions}
                onClose={() => setShowInstructions(false)}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AlbumDetailPage;
