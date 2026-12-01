import { useRef, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

export default function StickerCard({ sticker, onDelete, isOwner }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const getFullUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${API_BASE}${url}`;
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setPlaying(false);
    } else {
      audioRef.current.play();
      setPlaying(true);
    }
  };

  const handleEnded = () => setPlaying(false);

  return (
    <div className="sticker-card">
      <div className="sticker-media" onClick={togglePlay}>
        {sticker.imageUrl && (
          <img 
            src={getFullUrl(sticker.imageUrl)} 
            alt={sticker.name}
            className="sticker-image"
          />
        )}
        <div className={`audio-badge ${playing ? 'playing' : ''}`}>
          {playing ? '🔊' : '🔈'}
        </div>
      </div>
      
      <audio 
        ref={audioRef} 
        src={getFullUrl(sticker.audioUrl)} 
        onEnded={handleEnded}
        preload="metadata"
      />

      <div className="sticker-info">
        <h3>{sticker.name}</h3>
        <p className="description">{sticker.description}</p>
        <div className="meta">
          <span className="category">{sticker.category}</span>
          {sticker.price > 0 && <span className="price">R$ {sticker.price.toFixed(2)}</span>}
        </div>
        <p className="author">por {sticker.createdBy?.name || 'Anônimo'}</p>
        
        {isOwner && (
          <button className="btn-danger" onClick={() => onDelete(sticker._id)}>
            Excluir
          </button>
        )}
      </div>
    </div>
  );
}
