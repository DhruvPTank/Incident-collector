import { Users } from "../models/db.js";
import { mailer } from "../mailer.js";
import bcrypt from "bcrypt";
import { Op } from "sequelize";
import { APP_CONFIG } from "../app.config.js";

export async function createAdminUser(ytkid, email, password) {

  const admin_user = await Users.findOne({
    where: {
      is_admin: true
    }
  })
  if (admin_user) {
    return;
  }
  if (!ytkid || !email || !password) {
    return res.status(400).json({ message: 'Email, Username, Password is required' });
  }

  const user = await Users.findOne({
    where: {
      [Op.or]: [
        { ytkid: ytkid.toUpperCase() },
        { email: email.toLowerCase() }
      ],
    },
  });

  if (user) {
    return;
  }

  const hash = await bcrypt.hash(password, APP_CONFIG.SALT_ROUNDS);
  await Users.create({
    ytkid: ytkid.toUpperCase(),
    email: email.toLowerCase(),
    password: hash,
    is_admin: true
  });

  await mailer.sendRegistrationMail(email, ytkid, password);

}
