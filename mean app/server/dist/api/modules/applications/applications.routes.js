"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const applications_controller_1 = require("./applications.controller");
const auth_1 = require("../../../middleware/auth");
const router = (0, express_1.Router)();
router.post("/", auth_1.authenticate, applications_controller_1.createApplication);
router.get("/", (req, res, next) => {
    console.log('GET /api/applications route hit');
    (0, applications_controller_1.getApplicationsByQuery)(req, res);
});
router.get("/:id", applications_controller_1.getApplicationById);
router.patch("/:id/accept", auth_1.authenticate, applications_controller_1.acceptApplication);
router.patch("/:id/reject", auth_1.authenticate, applications_controller_1.rejectApplication);
exports.default = router;
