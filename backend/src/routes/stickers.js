const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const Sticker = require('../models/Sticker');
const auth = require('../middleware/auth');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'image' || file.fieldname === 'video') {
      cb(null, 'uploads/images/');
    } else if (file.fieldname === 'audio') {
      cb(null, 'uploads/audios/');
    } else {
      cb(null, 'uploads/');
    }
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'image' || file.fieldname === 'video') {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Apenas imagens ou vídeos são permitidos para o campo de mídia visual.'), false);
    }
  } else if (file.fieldname === 'audio') {
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Apenas arquivos de áudio são permitidos.'), false);
    }
  } else {
    cb(null, true);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 15 * 1024 * 1024 // 15MB max
  }
});

// Get all public stickers (or user's stickers if authenticated)
router.get('/', async (req, res) => {
  try {
    const stickers = await Sticker.find({ isPublic: true })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    res.json(stickers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao buscar figurinhas.' });
  }
});

// Get my stickers (protected)
router.get('/my', auth, async (req, res) => {
  try {
    const stickers = await Sticker.find({ createdBy: req.user._id })
      .sort({ createdAt: -1 });
    res.json(stickers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao buscar suas figurinhas.' });
  }
});

// Create sticker (protected) - supports file upload or URL
router.post('/', auth, upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'audio', maxCount: 1 },
  { name: 'video', maxCount: 1 }
]), async (req, res) => {
  try {
    const { name, description, price, category, imageUrl, audioUrl, videoUrl } = req.body;

    if (!name || !description || !category) {
      return res.status(400).json({ message: 'Nome, descrição e categoria são obrigatórios.' });
    }

    let finalImageUrl = imageUrl;
    let finalAudioUrl = audioUrl;
    let finalVideoUrl = videoUrl || null;

    // Handle uploaded files
    if (req.files) {
      if (req.files.image && req.files.image[0]) {
        finalImageUrl = `/uploads/images/${req.files.image[0].filename}`;
      }
      if (req.files.audio && req.files.audio[0]) {
        finalAudioUrl = `/uploads/audios/${req.files.audio[0].filename}`;
      }
      if (req.files.video && req.files.video[0]) {
        finalVideoUrl = `/uploads/images/${req.files.video[0].filename}`;
        // If video uploaded and no image, use video as visual
        if (!finalImageUrl) {
          finalImageUrl = finalVideoUrl;
        }
      }
    }

    if (!finalImageUrl || !finalAudioUrl) {
      return res.status(400).json({ 
        message: 'É necessário fornecer imagem/vídeo e áudio (via upload ou URL).' 
      });
    }

    const sticker = new Sticker({
      name,
      description,
      price: price ? Number(price) : 0,
      category,
      imageUrl: finalImageUrl,
      audioUrl: finalAudioUrl,
      videoUrl: finalVideoUrl,
      createdBy: req.user._id
    });

    await sticker.save();
    await sticker.populate('createdBy', 'name');

    res.status(201).json({
      message: 'Figurinha com áudio criada com sucesso!',
      sticker
    });
  } catch (error) {
    console.error('Erro ao criar figurinha:', error);
    res.status(500).json({ message: error.message || 'Erro interno do servidor.' });
  }
});

// Get single sticker
router.get('/:id', async (req, res) => {
  try {
    const sticker = await Sticker.findById(req.params.id).populate('createdBy', 'name');
    if (!sticker) {
      return res.status(404).json({ message: 'Figurinha não encontrada.' });
    }
    res.json(sticker);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar figurinha.' });
  }
});

// Delete sticker (only owner)
router.delete('/:id', auth, async (req, res) => {
  try {
    const sticker = await Sticker.findById(req.params.id);
    if (!sticker) {
      return res.status(404).json({ message: 'Figurinha não encontrada.' });
    }
    if (sticker.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Você não tem permissão para excluir esta figurinha.' });
    }
    await sticker.deleteOne();
    res.json({ message: 'Figurinha excluída com sucesso.' });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao excluir figurinha.' });
  }
});

module.exports = router;
