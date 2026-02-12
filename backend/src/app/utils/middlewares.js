import jwt from 'jsonwebtoken';
import { APP_CONFIG } from '../app.config.js';
import { Users } from '../models/db.js';
import { getUserFromToken } from '../models/users.js';
import multer from 'multer';

/**
 *  @type {import("express").RequestHandler}
 */
export const authValidator = async (req, res, next) => {
    // const token = req.cookies.token;
    const token = (req.get('Authorization') || req.query.token || '').replace('Bearer ', '');
    if (!token) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    try {
        jwt.verify(token, APP_CONFIG.JWT_PRIVATE_KEY);
        const user = await getUserFromToken(token);
        if (!user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        req.user = user;
        return next(null);
    }
    catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            const user = await Users.findOne({ where: { token } });
            if (!user) {
                return res.status(401).json({ message: 'Unauthorized!' });
            }
            // const newToken = generateToken(user);
            await Users.update({ token: null }, { where: { ytkid: user.ytkid } });
            // req.user = jwt.verify(newToken, APP_CONFIG.JWT_PRIVATE_KEY);
            return res.status(401).json({ message: 'Unauthorized!' });
        }
    }
}

export const multerFileHandler = multer({ dest: 'uploads/' });