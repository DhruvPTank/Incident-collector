import { unlink } from "node:fs/promises";
import { PrasangStatus } from "../utils/constants.js";
import { Files, Prasangs } from "./db.js";

export function getUsersPrasangs(queryParams) {
  const {
    ytkid,
    approved,
    pageSize,
    pageIndex,
    filterKey,
    filterValue,
    sortOrder,
    sortField
  } = queryParams;

  const where = { deleted: false };
  const order = [];
  const offset = ((pageIndex || 1) - 1) * pageSize;

  if (ytkid) {
    where.ytkid = ytkid;
  }

  if (sortOrder && sortField) {
    order.push([sortField, sortOrder == 'ascend' ? 'ASC' : 'DESC']);
  }

  if (approved) {
    where.approved = approved;
  }

  return Prasangs.findAndCountAll({ where, order, limit: pageSize, offset });
}

export async function createPrasang(prasangPayload, files, t) {
  const prasang = await Prasangs.create(prasangPayload, { transaction: t });
  await bulkCreateFile(prasang.id, files, t);
  await t.commit();
}

export async function bulkCreateFile(prasang_id, files, t) {
  return Files.bulkCreate(
    files.map(f => {
      return {
        prasang_id,
        file_name: f.originalname,
        file_path: f.filename,
      };
    }),
    { transaction: t }
  ).catch(async err => {
    t.rollback();
    await Promise.all(files.map(f => unlink(f.path)));
    throw err;
  });
}

export async function approvePrasang(grade, id) {
  await Prasangs.update({ status: PrasangStatus.APPROVED, grade }, { where: { id } })
}

export async function rejectPrasang(id) {
  await Prasangs.update({ status: PrasangStatus.REJECTED, grade: null }, { where: { id } });
}