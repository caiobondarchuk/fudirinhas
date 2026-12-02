const express = require('express');
const multer = require('multer');
const Sticker = require('../models/Sticker');
const auth = require('../middleware/auth');
const router = express.Router();

// Arquivos ficam na memória e são salvos no MongoDB como Base64
// (o disco da Railway é temporário, então não dá para gravar em pasta)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // 4MB por arquivo (limite do documento Mongo é 16MB)
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'image' && file.mimetype.startsWith('image/')) return cb(null, true);
    if (file.fieldname === 'audio' && file.mimetype.startsWith('audio/')) return cb(null, true);
    cb(new Error('Tipo de arquivo inválido. Envie uma imagem e/ou um áudio.'));
  }
});

const toDataUrl = (file) =>
  `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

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

// Create sticker (protected)
router.post('/', auth, (req, res, next) => {
  upload.fields([{ name: 'image', maxCount: 1 }, { name: 'audio', maxCount: 1 }])(req, res, (err) => {
    if (err) {
      const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Arquivo muito grande (máx. 4MB).' : err.message;
      return res.status(400).json({ message: msg });
    }
    next();
  });
}, async (req, res) => {
  try {
    const { name, description, category, imageUrl, audioUrl } = req.body;

    if (!name || !category) {
      return res.status(400).json({ message: 'Nome e categoria são obrigatórios.' });
    }

    let finalImageUrl = imageUrl || '';
    let finalAudioUrl = audioUrl || '';

    if (req.files?.image?.[0]) finalImageUrl = toDataUrl(req.files.image[0]);
    if (req.files?.audio?.[0]) finalAudioUrl = toDataUrl(req.files.audio[0]);

    if (!finalImageUrl) {
      return res.status(400).json({ message: 'Envie uma imagem (upload ou URL).' });
    }

    const sticker = await Sticker.create({
      name,
      description: description || '',
      category,
      imageUrl: finalImageUrl,
      audioUrl: finalAudioUrl,
      createdBy: req.user._id
    });
    await sticker.populate('createdBy', 'name');

    res.status(201).json({ message: 'Figurinha criada com sucesso!', sticker });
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
