import { Readable } from 'stream';
import express from 'express';
import { Files, Prasangs, sequelize, Subjects } from '../models/db.js';
import { createPrasang, getUsersPrasangs as getUserPrasangs } from '../models/prasangs.js';
import { APP_CONFIG } from '../app.config.js';
import { multerFileHandler } from '../utils/middlewares.js';

const router = express.Router();

router.post('/submit-prasang', multerFileHandler.array('files'), async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const {
      ytkid,
      prasang_date,
      subject,
      prasang_title,
      prasang_details,
    } = req.body;

    /**
     * @type {Express.Multer.File[]}
     */
    const files = req.files;

    if (!ytkid || !subject || !prasang_details) {
      return res.status(400).json({
        message: 'Subject and Prasang Details are required.'
      });
    }
    const prasang = {
      ytkid: ytkid.toUpperCase(),
      prasang_date: prasang_date ? new Date(prasang_date) : null,
      subject: subject,
      prasang_title:prasang_title,
      details: prasang_details
    }
    await createPrasang(prasang, files, t);
    res.status(201).send({ message: 'Prasang added successfully.' });
    return;
  } catch (error) {
    console.error(error);
    await t.rollback();
    next(error);
  }
});


// probably not used anywhere 
router.post('/prasang/update', async (req, res) => {
  const {
    id,
    prasang_date,
    subject,
    prasang_title,
    other_subject,
    details
  } = req.body;

  if (!id) {
    return res.status(400).json({ message: 'Prasang ID is required for update.' });
  }

  const prasang = await Prasangs.findByPk(id, { attributes: ['status'] });
  if (!prasang) {
    res.status(400).json({ message: 'Prasang not found.' });
    return
  }

  if (prasang.status == 'approved') {
    res.status(403).json({ message: 'Can not update approved prasang' });
  }

  const bodydata = { prasang_date, subject,prasang_title, other_subject, details };
  const payload = Object.fromEntries(Object.entries(bodydata).filter(([_, v]) => !!v));

  await Prasangs.update(payload, { where: { id } });
  return res.status(204).json({ message: 'Prasang updated successfully' });
});

/**
 * attached as /prasang to parent router
 */
router.get('/user-prasang', async (req, res) => {
  const prasangs = await getUserPrasangs(req.query);
  res.json(prasangs);
});

router.get('/prasang-files/:id', async (req, res) => {
  const id = req.params.id;
  const host = APP_CONFIG.FILE_HOST;
  const files = (await Files.findAll({ where: { prasang_id: id } }))
    .map(f => ({
      id: f.id,
      file_name: f.file_name,
      prasang_id: f.prasang_id,
      file_path: host + '/' + f.file_path + '/' + f.file_name
    }));
  res.status(200).json(files);
});

router.get('/download-prasang', async (req, res) => {
  const prasangs = JSON.parse(JSON.stringify(await Prasangs.findAll()));
  const headers = Object.keys(prasangs[0]).join(',');
  const data = prasangs.map(prasang => Object.values(prasang).join(','))
  data.unshift(headers);
  const result = data.join('\n');
  const downloadPrasangs = Readable.from(result);
  res.set('Content-Disposition', 'attachment; filename=downloadPrasangs.csv');
  downloadPrasangs.pipe(res);
});

router.get('/get-subject', async (req, res, next) => {
  try {
    const {
      pageSize,
      pageIndex,
      sortOrder,
      sortField
    } = req.query;

    const order = [];
    const offset = ((pageIndex || 1) - 1);

    if (sortOrder && sortField) {
      order.push([sortField, sortOrder == 'ascend' ? 'ASC' : 'DESC']);
    }
    const subjects = await Subjects.findAndCountAll(
      {
        order,
        limit: pageSize,
        offset: offset,
      }
    );

    res.status(200).json(subjects);

  } catch (error) {
    next(error);
  }
});

export default router;