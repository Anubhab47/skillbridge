import { Router } from "express";
import { 
    createApplication, 
    getApplicationById, 
    getApplicationsByQuery, 
    acceptApplication, 
    rejectApplication 
} from "./applications.controller";
import { authenticate } from '../../../middleware/auth';

const router = Router();

router.post("/", authenticate, createApplication);


router.get("/", (req, res, next) => {
    console.log('GET /api/applications route hit');
    getApplicationsByQuery(req, res);
});
router.get("/:id", getApplicationById);
router.patch("/:id/accept", authenticate, acceptApplication);
router.patch("/:id/reject", authenticate, rejectApplication);

export default router;