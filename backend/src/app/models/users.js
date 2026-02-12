import { Users } from './db.js';

export async function getUser(ytkid, res) {
  return await Users.findOne({
    where: { ytkid },
    attributes: ['ytkid', 'is_admin']
  });
}

export async function logoutUser(ytkid) {
  return await Users.update({ token: null }, { where: { ytkid } });
}

export function getUserFromToken(token) {
  return Users.findOne({ where: { token }, attributes: ['ytkid', 'email', 'is_admin'] });
}