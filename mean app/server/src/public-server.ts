import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Schema, model } from 'mongoose';

// Define Opportunity Schema
const opportunitySchema = new Schema({
  ngo_id: { type: Schema.Types.ObjectId, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  required_skills: { type: [String], required: true },
  duration: { type: String },
  location: { type: String },
  status: { type: String, enum: ["open", "closed"], default: "open" },
});

const Opportunity = model('Opportunity', opportunitySchema);

// Create Express app
const app = express();

// Configure CORS
app.use(cors());

// Parse JSON bodies
app.use(express.json());

// GET all opportunities
app.get('/api/opportunities', async (req, res) => {
  try {
    const opportunities = await Opportunity.find();
    res.json(opportunities);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch opportunities' });
  }
});

// GET single opportunity
app.get('/api/opportunities/:id', async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ error: 'Opportunity not found' });
    }
    res.json(opportunity);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch opportunity' });
  }
});

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/skillbridge')
  .then(() => {
    console.log('Connected to MongoDB');
    
    // Start server
    const PORT = 5001;
    app.listen(PORT, () => {
      console.log(`Public opportunities server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to connect to MongoDB:', error);
  });