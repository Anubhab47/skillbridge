"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateMessageId = exports.validateMessageSend = void 0;
const express_validator_1 = require("express-validator");
exports.validateMessageSend = [
    (0, express_validator_1.body)('recipientId')
        .notEmpty()
        .withMessage('Recipient ID is required')
        .isMongoId()
        .withMessage('Invalid recipient ID'),
    (0, express_validator_1.body)('content')
        .notEmpty()
        .withMessage('Message content is required')
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Message content cannot exceed 1000 characters'),
    (0, express_validator_1.body)('subject')
        .optional()
        .trim()
        .isLength({ max: 200 })
        .withMessage('Subject cannot exceed 200 characters'),
    (0, express_validator_1.body)('messageType')
        .optional()
        .isIn(['application_accepted', 'application_rejected', 'custom'])
        .withMessage('Invalid message type'),
    (0, express_validator_1.body)('applicationId')
        .optional()
        .isMongoId()
        .withMessage('Invalid application ID'),
    (req, res, next) => {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: errors.array()
            });
        }
        next();
    }
];
exports.validateMessageId = [
    (0, express_validator_1.param)('id')
        .notEmpty()
        .withMessage('Message ID is required')
        .isMongoId()
        .withMessage('Invalid message ID'),
    (req, res, next) => {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Invalid message ID',
                errors: errors.array()
            });
        }
        next();
    }
];
