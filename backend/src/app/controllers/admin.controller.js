import express from "express";
import { approvePrasang, bulkCreateFile, rejectPrasang } from "../models/prasangs.js";
import { Prasangs, Users, Files, sequelize, Subjects } from "../models/db.js";
import { Op } from "sequelize";
import { multerFileHandler } from "../utils/middlewares.js";
import { unlink } from 'node:fs/promises';
import path from "node:path";
import { APP_CONFIG } from "../app.config.js";
import { existsSync } from "node:fs";

const router = express.Router();

router.use((req, res, next) => {
  if (req.user.is_admin) {
    return next()
  }
  return res.status(403).json({ message: 'Forbidden' });
});

router.put('/approve-prasang', async (req, res) => {
  const { id: prasangId, grade } = req.body;
  if (!prasangId) {
    return res.status(400).json({ error: 'Prasang ID is required' });
  }
  if (!grade) {
    return res.status(400).json({ error: 'Grade is required for approval.' });
  }
  await approvePrasang(grade, prasangId);
  res.status(204).json({ message: 'Prasang approved succesfully' });
});

router.put('/reject-prasang', async (req, res) => {
  const { prasangId } = req.body;
  if (!prasangId) {
    return res.status(400).json({ error: 'Prasang ID is required' });
  }
  await rejectPrasang(prasangId);
  res.status(204).json({ message: 'Prasang rejected succesfully' });
});

router.get('/get-all-prasangs/:status', async (req, res) => {
  const status = req.params.status;
  const {
    approved,
    pageSize,
    filterKey,
    filterValue,
    pageIndex,
    sortOrder,
    sortField,
  } = req.query;

  const where = { deleted: false, status };
  const order = [];
  const offset = ((pageIndex || 1) - 1);

  // if (ytkid && ytkid !== 'admin') {
  //   where.ytkid = ytkid;
  // }

  if (filterKey && filterValue) {
    where[filterKey] = {
      [Op.in]: Array.isArray(filterValue) ? filterValue : [filterValue]
    }
  }

  if (sortOrder && sortField) {
    order.push([sortField, sortOrder == 'ascend' ? 'ASC' : 'DESC']);
  }

  if (approved) {
    where.approved = approved;
  }
  const data = await Prasangs.findAndCountAll({
    where,
    order,
    limit: pageSize,
    offset,
    include: [{ model: Files, required: false, as: 'files' }]
  });
  res.status(200).send(data);
  return
});

router.put('/update-prasang', multerFileHandler.array('files'), async (req, res) => {
  const {
    prasang_id,
    prasang_date,
    subject,
    prasag_title,
    prasang_details,
    existing_files,
  } = req.body || {};

  const t = await sequelize.transaction();

  /** @type {Array<{name: string, id: number}>} */
  const existing = JSON.parse(existing_files).map(f => f.id);
  await Prasangs.update({
    subject,
    prasag_title,
    prasang_date,
    details: prasang_details,
  }, { where: { id: prasang_id }, transaction: t });

  // files in db for all prasangs
  const prasangFiles = await Files.findAll({ where: { prasang_id }, raw: true });
  // files removed by used during update
  const removedFiles = prasangFiles.filter(f => !existing.includes(f.id));
  // array of files id to be passed to delete query
  const removeList = removedFiles.map(f => f.id);
  await Files.destroy({ where: { id: { [Op.in]: removeList } }, transaction: t });

  // files that exists should be send for deletion from dist
  const deleteList = removedFiles
    .map(f => path.join(APP_CONFIG.FILES_ROOT, f.file_path))
    .filter(f => existsSync(f))
    .map(f => unlink(f));

  await Promise.all(deleteList).catch(e => console.error('error while deleting files --> ', err));
  await bulkCreateFile(prasang_id, req.files, t);
  t.commit();
  res.status(200).json({ message: 'Prasang updated successfully' });
});

router.get('/users', async (req, res) => {
  const {
    ytkid,
    pageSize,
    pageIndex,
    sortOrder,
    sortField
  } = req.query;

  const where = { deleted: false };
  const order = [];
  const offset = ((pageIndex || 1) - 1);

  if (ytkid) {
    where.ytkid = ytkid;
  }

  if (sortOrder && sortField) {
    order.push([sortField, sortOrder == 'ascend' ? 'ASC' : 'DESC']);
  }

  const users = await Users.findAndCountAll({
    where: { is_admin: false },
    attributes: ['ytkid', 'email', 'is_active'],
    order,
    limit: pageSize,
    offset: offset,
  });

  return res.status(200).json(users)
})

router.post('/add-subject', async (req, res, next) => {
  try {
    const { subject_gujarati, subject_english } = req.body;
    if (!subject_gujarati || !subject_english) {
      return res.status(400).json({ message: 'Both subject_gujarati and subject_english are required.' });
    }

    // create normalized key
    const subject_key = subject_english.toLowerCase().trim().replace(/\s+/g, '_');
    const subject = `${subject_gujarati} (${subject_english})`;
    const existing = await Subjects.findOne({
      where: {
        subject_key: subject_key
      }
    });

    if (existing) {
      return res.status(409).json({ message: 'Subject already exists!' });
    }

    // Insert new record
    const subjectRecord = await Subjects.create({ subject_key, subject });
    res.status(201).json(subjectRecord);

  } catch (error) {
    next(error);
  }
});


export default router;