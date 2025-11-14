import React from 'react';
import { Photo } from '../types';
import './ThumbnailList.css';

interface ThumbnailListProps {
  photos: Photo[];
  currentIndex: number;
  onSelectPhoto: (index: number) => void;
}

// 修复UTF-8编码问题
const fixUtf8Encoding = (str: string): string => {
  // 已知的乱码模式 -> 正确中文的映射
  const fixMap: { [key: string]: string } = {
    'å¤§åŽ': '大厅',
    'Ã¤Â½Â': '大',
    'Ã¤Â½': '大',
    'å¤§': '大',
    'Ã¤Â': '大',
    'Ã¥Â': '厅',
  };

  let fixed = str;
  for (const [wrong, correct] of Object.entries(fixMap)) {
    fixed = fixed.replace(new RegExp(wrong, 'g'), correct);
  }

  return fixed;
};

// 提取文件名（不含扩展名）
const getFileNameWithoutExtension = (fileName: string): string => {
  const lastDotIndex = fileName.lastIndexOf('.');
  let name = lastDotIndex === -1 ? fileName : fileName.substring(0, lastDotIndex);

  // 修复UTF-8编码问题
  name = fixUtf8Encoding(name);

  return name;
};

const ThumbnailList: React.FC<ThumbnailListProps> = ({
  photos,
  currentIndex,
  onSelectPhoto
}) => {
  return (
    <div className="thumbnail-list-container">
      <div className="thumbnail-list-wrapper">
        {photos.map((photo, index) => (
          <div
            key={photo.id}
            className={`thumbnail-item-wrapper ${index === currentIndex ? 'active' : ''}`}
            onClick={() => onSelectPhoto(index)}
            title={fixUtf8Encoding(photo.original_name)}
          >
            <div className="thumbnail-item">
              <img
                src={`http://localhost:3000/${photo.thumb_path}`}
                alt={fixUtf8Encoding(photo.original_name)}
              />
              <div className="thumbnail-overlay">
                <span className="photo-number">{index + 1}</span>
              </div>
            </div>
            <div className="thumbnail-name">
              {getFileNameWithoutExtension(photo.original_name)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ThumbnailList;
