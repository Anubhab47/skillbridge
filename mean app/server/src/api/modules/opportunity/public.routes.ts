import { Router } from "express";
import Opportunity from "./opportunity.model";

const router = Router();

// Public GET endpoint for opportunities
router.get("/", async (req, res) => {
  try {
    const opportunities = await Opportunity.find();
    res.status(200).json(opportunities);
  } catch (err: any) {
    res.status(500).json({ 
      success: false, 
      message: err.message 
    });
  }
});

// Public GET endpoint for a single opportunity
router.get("/:id", async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ 
        success: false, 
        message: "Opportunity not found" 
      });
    }
    res.status(200).json(opportunity);
  } catch (err: any) {
    res.status(500).json({ 
      success: false, 
      message: err.message 
    });
  }
});

export default router;