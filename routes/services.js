const express = require('express');
const router = express.Router();
const { getServices, getServiceById } = require('../dataStore');

router.get('/', async (req, res) => {
  try {
    res.json(getServices());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const service = getServiceById(req.params.id);
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    res.json(service);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
