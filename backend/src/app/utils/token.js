import { APP_CONFIG } from "../app.config.js";
import jsonwebtoken from 'jsonwebtoken';

export function generateToken(user) {
    return jsonwebtoken.sign(
        { ytkid: user.ytkid, is_admin: user.is_admin },
        APP_CONFIG.JWT_PRIVATE_KEY,
        { expiresIn: APP_CONFIG.JWT_EXPIRE_TIME }
    )
}