import { useRef, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

// Converte a imagem para WebP 512x512 (formato usado pelas figurinhas do WhatsApp)
async function imageToWebp(src) {
  const blob = await (await fetch(src)).blob();
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const scale = Math.min(512 / bitmap.width, 512 / bitmap.height);
  const w = bitmap.width * scale;
  const h = bitmap.height * scale;
  ctx.drawImage(bitmap, (512 - w) / 2, (512 - h) / 2, w, h);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.9));
}

function download(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function StickerCard({ sticker, onDelete, isOwner }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [sharing, setSharing] = useState(false);

  const getFullUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    return `${API_BASE}${url}`;
  };

  const hasAudio = !!sticker.audioUrl;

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

  // Compartilha pelo menu do celular (escolha o WhatsApp). Se não der, baixa os arquivos.
  const handleShare = async () => {
    setSharing(true);
    try {
      const webp = await imageToWebp(getFullUrl(sticker.imageUrl));
      const files = [new File([webp], `${sticker.name}.webp`, { type: 'image/webp' })];

      if (hasAudio) {
        const audioBlob = await (await fetch(getFullUrl(sticker.audioUrl))).blob();
        const ext = (audioBlob.type.split('/')[1] || 'mp3').split(';')[0];
        files.push(new File([audioBlob], `${sticker.name}.${ext}`, { type: audioBlob.type }));
      }

      if (navigator.canShare && navigator.canShare({ files })) {
        await navigator.share({ files, title: sticker.name });
      } else {
        files.forEach((f) => download(f, f.name));
        alert('Seu navegador não abre o compartilhamento. Os arquivos foram baixados: envie pelo WhatsApp.');
      }
    } catch (err) {
      if (err.name !== 'AbortError') alert('Não foi possível compartilhar esta figurinha.');
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="sticker-card">
      <div className="sticker-media" onClick={hasAudio ? togglePlay : undefined}>
        {sticker.imageUrl && (
          <img src={getFullUrl(sticker.imageUrl)} alt={sticker.name} className="sticker-image" />
        )}
        {hasAudio && (
          <div className={`audio-badge ${playing ? 'playing' : ''}`}>{playing ? '🔊' : '🔈'}</div>
        )}
      </div>

      {hasAudio && (
        <audio
          ref={audioRef}
          src={getFullUrl(sticker.audioUrl)}
          onEnded={() => setPlaying(false)}
          preload="metadata"
        />
      )}

      <div className="sticker-info">
        <h3>{sticker.name}</h3>
        {sticker.description && <p className="description">{sticker.description}</p>}
        <div className="meta">
          <span className="category">{sticker.category}</span>
        </div>
        <p className="author">por {sticker.createdBy?.name || 'Anônimo'}</p>

        <button className="btn-primary" onClick={handleShare} disabled={sharing}>
          {sharing ? 'Preparando...' : 'Enviar pro WhatsApp'}
        </button>

        {isOwner && (
          <button className="btn-danger" onClick={() => onDelete(sticker._id)}>
            Excluir
          </button>
        )}
      </div>
    </div>
  );
}
