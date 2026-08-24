import { validationResult } from 'express-validator';

const validateResult = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(400);
        // 
        const errorMessage = errors.array().map(err => err.msg).join(', ');
        return next(new Error(errorMessage));
    }
    next();
};

export { validateResult };