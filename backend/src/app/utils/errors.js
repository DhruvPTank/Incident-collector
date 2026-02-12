/**
 * @param {import("express").Response} res 
 * @returns 
 */
export function internalServerError(res) {
    return res.status(500).json({ message: 'Internal server error' });
}