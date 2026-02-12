import 'dotenv/config';

const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;

if (!EMAIL_USER) {
    console.warn('Email user is not configured. Email related functionalities won\'t work.');
}

if (!EMAIL_PASS) {
    console.warn('Email password is not configured. Email related functionalities won\'t work.');
}

export const APP_CONFIG = {
    EMAIL_USER: EMAIL_USER,
    EMAIL_PASS: EMAIL_PASS,
    JWT_PRIVATE_KEY: process.env.JWT_PRIVATE_KEY || 'Mahant@100',
    JWT_EXPIRE_TIME: 24 * 60 * 60, // expire in 24 hours
    FILES_ROOT: process.env.FILES_ROOT || 'uploads',
    STRAY_FILES_ROOT: process.env.STRAY_FILES_ROOT || 'stray',
    FILE_HOST: process.env.FILE_HOST +'/api/files',
    ADMIN_USER: process.env.ADMIN_USER,
    ADMIN_PASS: process.env.ADMIN_PASS,
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    SALT_ROUNDS: 10
};