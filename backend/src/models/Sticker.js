const mongoose = require('mongoose');

const stickerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  // Descrição opcional
  description: { type: String, trim: true, default: '' },
  category: {
    type: String,
    required: true,
    enum: ['Funny', 'Meme', 'Reaction', 'Custom', 'Music', 'Voice', 'Effects'],
    default: 'Custom'
  },
  // Imagem: data URL (Base64) ou link externo
  imageUrl: { type: String, required: true },
  // Áudio opcional
  audioUrl: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isPublic: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Sticker', stickerSchema);
