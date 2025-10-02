const express = require('express');
const router = express.Router();
const Master = require('../models/master');

// ================= GET all master data =================
router.get('/', async (req, res) => {
  try {
    const data = await Master.find().lean(); // get plain JS objects
    const masterData = {};

    data.forEach(item => {
      if (item.type === 'zones') {
        masterData.zones = masterData.zones || {};
        masterData.zones[item.project] = masterData.zones[item.project] || [];
        masterData.zones[item.project].push(item); // keep full item
      } else {
        masterData[item.type] = masterData[item.type] || [];
        masterData[item.type].push(item); // keep full item
      }
    });

    res.json(masterData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ================= POST new item =================
router.post('/:type', async (req, res) => {
  const { type } = req.params;
  const { value, project } = req.body;

  if (!value || value.trim() === '') {
    return res.status(400).json({ message: 'Value is required' });
  }

  try {
    const existing = await Master.findOne({ type, value, project: project || null });
    if (existing) return res.status(400).json({ message: 'Item already exists' });

    const newItem = new Master({ type, value, project: project || null, active: true });
    await newItem.save();

    res.status(201).json({ success: true, data: newItem });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ================= PATCH toggle active =================
router.patch('/:type/:id/toggle', async (req, res) => {
  const { type, id } = req.params;

  try {
    const item = await Master.findById(id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    item.active = !item.active;
    await item.save();

    res.json({ success: true, message: `${item.value} is now ${item.active ? 'active' : 'inactive'}`, data: item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ================= PATCH toggle zone =================
router.patch('/zones/:id/toggle', async (req, res) => {
  const { id } = req.params;

  try {
    const item = await Master.findById(id);
    if (!item || item.type !== 'zones') return res.status(404).json({ message: 'Zone not found' });

    item.active = !item.active;
    await item.save();

    res.json({ success: true, message: `${item.value} is now ${item.active ? 'active' : 'inactive'}`, data: item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
// this for my propert form dropdown value fetch
router.get('/active', async (req, res) => {
  try {
    const data = await Master.find({ active: true }).lean();
    const masterData = {};

    data.forEach(item => {
      if (item.type === 'zones') {
        masterData.zones = masterData.zones || {};
        masterData.zones[item.project] = masterData.zones[item.project] || [];
        masterData.zones[item.project].push(item.value);
      } else {
        masterData[item.type] = masterData[item.type] || [];
        masterData[item.type].push(item.value);
      }
    });

    res.json(masterData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
