import path from "node:path";
import { Files } from "../models/db.js";
import { readdir, rename } from "node:fs/promises";
import { APP_CONFIG } from "../app.config.js";
import { Op } from "sequelize";


export async function syncFiles() {
    const filesInDB = (await Files.findAll({ attributes: ['file_path'], raw: true }))
        .map(f => f.file_path);
    const filesInDir = await readdir(path.join(APP_CONFIG.FILES_ROOT));
    const filesToDelete = filesInDir.filter(f => !filesInDB.includes(f));
    const clearFromDB = filesInDB.filter(f => !filesInDir.includes(f));

    await Promise.all(filesToDelete.map(f => rename(
        path.join(APP_CONFIG.FILES_ROOT, f),
        path.join(APP_CONFIG.STRAY_FILES_ROOT, f)
    )));
    await Files.destroy({ where: { file_path: { [Op.in]: clearFromDB } } });
}
