import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Opportunity from "./api/modules/opportunity/opportunity.model";

dotenv.config();

const app = express();

// Configure CORS - allow all origins for testing
app.use(cors());

// Basic middleware
app.use(express.json());

// Simple GET endpoint for opportunities
app.get('/api/opportunities', async (req, res) => {
  try {
    const opportunities = await Opportunity.find();
    res.json(opportunities);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch opportunities' });
  }
});

// Simple GET endpoint for single opportunity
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

export default app;