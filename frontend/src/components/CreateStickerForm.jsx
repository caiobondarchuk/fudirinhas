import { useState } from 'react';
import { stickersAPI } from '../services/api';

export default function CreateStickerForm({ onCreated, onCancel }) {
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: 0,
    category: 'Custom',
    imageUrl: '',
    audioUrl: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [audioFile, setAudioFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [previewAudio, setPreviewAudio] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const categories = ['Funny', 'Meme', 'Reaction', 'Custom', 'Music', 'Voice', 'Effects'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewImage(URL.createObjectURL(file));
      setForm((prev) => ({ ...prev, imageUrl: '' }));
    }
  };

  const handleAudioChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAudioFile(file);
      setPreviewAudio(URL.createObjectURL(file));
      setForm((prev) => ({ ...prev, audioUrl: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('price', form.price);
      formData.append('category', form.category);

      if (imageFile) {
        formData.append('image', imageFile);
      } else if (form.imageUrl) {
        formData.append('imageUrl', form.imageUrl);
      }

      if (audioFile) {
        formData.append('audio', audioFile);
      } else if (form.audioUrl) {
        formData.append('audioUrl', form.audioUrl);
      }

      const { data } = await stickersAPI.create(formData);
      onCreated(data.sticker);
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao criar figurinha.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-form-card">
      <h3>Criar Nova Fudirinha</h3>
      <p className="form-hint">
        Simule a nova função de figurinhas com áudio do WhatsApp: envie uma imagem/vídeo + um áudio (até ~10s recomendado).
      </p>

      {error && <div className="error-msg">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label>Nome *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Ex: Risada épica"
              required
            />
          </div>
          <div className="form-group">
            <label>Categoria *</label>
            <select name="category" value={form.category} onChange={handleChange} required>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Descrição *</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Descreva a figurinha..."
            rows={2}
            required
          />
        </div>

        <div className="form-group">
          <label>Preço (opcional, R$)</label>
          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            min="0"
            step="0.01"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Imagem / Vídeo *</label>
            <input type="file" accept="image/*,video/*" onChange={handleImageChange} />
            <small>ou cole uma URL:</small>
            <input
              name="imageUrl"
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://..."
              disabled={!!imageFile}
            />
            {previewImage && (
              <img src={previewImage} alt="Preview" className="preview-media" />
            )}
          </div>

          <div className="form-group">
            <label>Áudio *</label>
            <input type="file" accept="audio/*" onChange={handleAudioChange} />
            <small>ou cole uma URL:</small>
            <input
              name="audioUrl"
              value={form.audioUrl}
              onChange={handleChange}
              placeholder="https://..."
              disabled={!!audioFile}
            />
            {previewAudio && (
              <audio controls src={previewAudio} className="preview-audio" />
            )}
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Criando...' : 'Criar Figurinha'}
          </button>
        </div>
      </form>
    </div>
  );
}
