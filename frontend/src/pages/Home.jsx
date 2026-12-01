import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { stickersAPI } from '../services/api';
import StickerCard from '../components/StickerCard';
import CreateStickerForm from '../components/CreateStickerForm';

export default function Home() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [stickers, setStickers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const fetchStickers = async () => {
    try {
      setLoading(true);
      const { data } = await stickersAPI.getAll();
      setStickers(data);
    } catch (err) {
      setError('Erro ao carregar figurinhas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStickers();
  }, []);

  const handleCreated = (newSticker) => {
    setStickers((prev) => [newSticker, ...prev]);
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir esta figurinha?')) return;
    try {
      await stickersAPI.delete(id);
      setStickers((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao excluir.');
    }
  };

  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-left">
          <span className="logo-small">🎧</span>
          <h1>Fudirinhas</h1>
        </div>
        <div className="header-right">
          <span className="user-name">Olá, {user?.name}</span>
          <button className="btn-secondary" onClick={logout}>Sair</button>
        </div>
      </header>

      <main className="main-content">
        <div className="actions-bar">
          <h2>Minhas Fudirinhas</h2>
          <button 
            className="btn-primary" 
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancelar' : '+ Nova Figurinha'}
          </button>
        </div>

        {showForm && (
          <CreateStickerForm 
            onCreated={handleCreated} 
            onCancel={() => setShowForm(false)} 
          />
        )}

        {error && <div className="error-msg">{error}</div>}

        {loading ? (
          <div className="loading">Carregando figurinhas...</div>
        ) : stickers.length === 0 ? (
          <div className="empty-state">
            <p>Nenhuma figurinha ainda. Crie a primeira!</p>
            <p className="hint">Faça upload de uma imagem/vídeo + áudio para simular as novas sound stickers do WhatsApp.</p>
          </div>
        ) : (
          <div className="stickers-grid">
            {stickers.map((sticker) => (
              <StickerCard 
                key={sticker._id} 
                sticker={sticker} 
                onDelete={handleDelete}
                isOwner={sticker.createdBy?._id === user?.id || sticker.createdBy === user?.id}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Projeto Prático: Desenvolvimento Full Stack Assistido por IA</p>
        <p>Tema: Fudirinhas — Criador de Figurinhas com Áudio para WhatsApp</p>
      </footer>
    </div>
  );
}
