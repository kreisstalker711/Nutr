const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/images', express.static(path.join(__dirname, 'images')));

// Serve Favicon
app.get('/favicon.ico', (req, res) => {
  res.sendFile(path.join(__dirname, 'images', 'favicon.ico'));
});

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'plant-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Mock plant database
const plantDatabase = {
  spinach: {
    name: 'Spinach',
    scientificName: 'Spinacia oleracea',
    type: 'Leafy Green Vegetable',
    category: 'Vegetable',
    nutrients: [
      { name: 'Vitamin A', value: 469, unit: 'µg', dailyValue: 52 },
      { name: 'Vitamin C', value: 28, unit: 'mg', dailyValue: 31 },
      { name: 'Vitamin K', value: 483, unit: 'µg', dailyValue: 402 },
      { name: 'Iron', value: 2.7, unit: 'mg', dailyValue: 15 },
      { name: 'Calcium', value: 99, unit: 'mg', dailyValue: 10 },
      { name: 'Protein', value: 2.9, unit: 'g', dailyValue: 6 },
      { name: 'Fiber', value: 2.2, unit: 'g', dailyValue: 9 },
      { name: 'Folate', value: 194, unit: 'µg', dailyValue: 49 }
    ],
    benefits: [
      'Rich in antioxidants',
      'Supports eye health',
      'Helps regulate blood pressure',
      'Promotes bone health'
    ],
    season: 'Spring, Fall',
    servingSize: '100g raw'
  },
  kale: {
    name: 'Kale',
    scientificName: 'Brassica oleracea',
    type: 'Leafy Green Vegetable',
    category: 'Vegetable',
    nutrients: [
      { name: 'Vitamin A', value: 681, unit: 'µg', dailyValue: 76 },
      { name: 'Vitamin C', value: 93, unit: 'mg', dailyValue: 103 },
      { name: 'Vitamin K', value: 390, unit: 'µg', dailyValue: 325 },
      { name: 'Iron', value: 1.5, unit: 'mg', dailyValue: 8 },
      { name: 'Calcium', value: 254, unit: 'mg', dailyValue: 25 },
      { name: 'Protein', value: 3.3, unit: 'g', dailyValue: 7 },
      { name: 'Fiber', value: 4.1, unit: 'g', dailyValue: 16 }
    ],
    benefits: [
      'Powerful antioxidant properties',
      'Supports heart health',
      'Anti-inflammatory effects',
      'May help lower cholesterol'
    ],
    season: 'Fall, Winter',
    servingSize: '100g raw'
  },
  tomato: {
    name: 'Tomato',
    scientificName: 'Solanum lycopersicum',
    type: 'Fruit Vegetable',
    category: 'Vegetable',
    nutrients: [
      { name: 'Vitamin C', value: 14, unit: 'mg', dailyValue: 16 },
      { name: 'Vitamin K', value: 7.9, unit: 'µg', dailyValue: 7 },
      { name: 'Potassium', value: 237, unit: 'mg', dailyValue: 5 },
      { name: 'Folate', value: 15, unit: 'µg', dailyValue: 4 },
      { name: 'Lycopene', value: 2573, unit: 'µg', dailyValue: null },
      { name: 'Fiber', value: 1.2, unit: 'g', dailyValue: 5 }
    ],
    benefits: [
      'High in lycopene (antioxidant)',
      'Supports heart health',
      'May reduce cancer risk',
      'Good for skin health'
    ],
    season: 'Summer',
    servingSize: '100g raw'
  },
  carrot: {
    name: 'Carrot',
    scientificName: 'Daucus carota',
    type: 'Root Vegetable',
    category: 'Vegetable',
    nutrients: [
      { name: 'Vitamin A', value: 835, unit: 'µg', dailyValue: 93 },
      { name: 'Vitamin K', value: 13, unit: 'µg', dailyValue: 11 },
      { name: 'Potassium', value: 320, unit: 'mg', dailyValue: 7 },
      { name: 'Fiber', value: 2.8, unit: 'g', dailyValue: 11 },
      { name: 'Beta-carotene', value: 8285, unit: 'µg', dailyValue: null }
    ],
    benefits: [
      'Excellent for eye health',
      'Supports immune function',
      'Promotes healthy skin',
      'May reduce cholesterol'
    ],
    season: 'Fall, Winter',
    servingSize: '100g raw'
  }
};

// Routes

// Serve Frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'NUTR Backend Server Running',
    timestamp: new Date().toISOString()
  });
});

// Analyze plant image (mock AI analysis)
app.post('/api/analyze', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        error: 'No image file uploaded' 
      });
    }

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Mock plant detection - randomly select a plant
    const plantKeys = Object.keys(plantDatabase);
    const randomPlant = plantKeys[Math.floor(Math.random() * plantKeys.length)];
    const plantData = plantDatabase[randomPlant];

    // Add confidence score
    const confidence = (Math.random() * 15 + 85).toFixed(1); // 85-100%

    res.json({
      success: true,
      confidence: parseFloat(confidence),
      plant: plantData,
      imageUrl: `/uploads/${req.file.filename}`,
      analyzedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to analyze image' 
    });
  }
});

// Analyze base64 image
app.post('/api/analyze-base64', async (req, res) => {
  try {
    const { image } = req.body;
    
    if (!image) {
      return res.status(400).json({ 
        success: false, 
        error: 'No image data provided' 
      });
    }

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Mock plant detection
    const plantKeys = Object.keys(plantDatabase);
    const randomPlant = plantKeys[Math.floor(Math.random() * plantKeys.length)];
    const plantData = plantDatabase[randomPlant];

    const confidence = (Math.random() * 15 + 85).toFixed(1);

    res.json({
      success: true,
      confidence: parseFloat(confidence),
      plant: plantData,
      analyzedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to analyze image' 
    });
  }
});

// Get all plants in database
app.get('/api/plants', (req, res) => {
  res.json({
    success: true,
    count: Object.keys(plantDatabase).length,
    plants: Object.values(plantDatabase)
  });
});

// Get specific plant by name
app.get('/api/plants/:name', (req, res) => {
  const plantName = req.params.name.toLowerCase();
  const plant = plantDatabase[plantName];
  
  if (plant) {
    res.json({
      success: true,
      plant: plant
    });
  } else {
    res.status(404).json({
      success: false,
      error: 'Plant not found'
    });
  }
});

// Search plants
app.get('/api/search', (req, res) => {
  const query = req.query.q?.toLowerCase() || '';
  
  if (!query) {
    return res.status(400).json({
      success: false,
      error: 'Search query required'
    });
  }

  const results = Object.values(plantDatabase).filter(plant => 
    plant.name.toLowerCase().includes(query) ||
    plant.scientificName.toLowerCase().includes(query) ||
    plant.type.toLowerCase().includes(query)
  );

  res.json({
    success: true,
    count: results.length,
    query: query,
    results: results
  });
});

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║   🌱 NUTR Backend Server Running     ║
╚═══════════════════════════════════════╝

Server: http://localhost:${PORT}
Health: http://localhost:${PORT}/api/health
API Endpoints:
  - POST /api/analyze (multipart/form-data)
  - POST /api/analyze-base64 (JSON)
  - GET  /api/plants
  - GET  /api/plants/:name
  - GET  /api/search?q=query

Ready to analyze plants! 🚀
  `);
});