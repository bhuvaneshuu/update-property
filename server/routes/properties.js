const router = require('express').Router();
const Property = require('../models/Property');
const multer = require('multer');
const path = require('path');

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10000000 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|pdf/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only images and PDFs are allowed'));
  }
});

// Get all properties (paginated)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const filter = { status: 'active' };

    if (req.query.propertyType) filter.propertyType = req.query.propertyType;
    if (req.query.transactionType) filter.transactionType = req.query.transactionType;
    if (req.query.project) filter.project = req.query.project;

    const properties = await Property.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ dateListed: -1 });

    const total = await Property.countDocuments(filter);

    res.json({
      properties,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create property (two-step process)
router.post('/step1', async (req, res) => {
  try {
    const propertyData = req.body;
    const property = new Property(propertyData);
    await property.save();
    res.status(201).json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

const cpUpload = upload.fields([
  { name: 'propertyImages', maxCount: 10 },
  { name: 'floorPlan', maxCount: 1 },
  { name: 'propertyDocuments', maxCount: 5 }
]);

router.put('/step2/:id', cpUpload, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Handle propertyImages
    if (req.files['propertyImages']) {
      updates.propertyImages = req.files['propertyImages'].map(file => file.path);
    }

    // Handle floorPlan
    if (req.files['floorPlan']) {
      updates.floorPlan = req.files['floorPlan'][0].path;
    }

    // Handle propertyDocuments
    if (req.files['propertyDocuments']) {
      updates.propertyDocuments = req.files['propertyDocuments'].map(file => file.path);
    }

    const property = await Property.findByIdAndUpdate(id, updates, { new: true });
    res.json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single property
router.get('/:id', async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }
    res.json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update property status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete property
router.delete('/:id', async (req, res) => {
  try {
    await Property.findByIdAndDelete(req.params.id);
    res.json({ message: 'Property deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;