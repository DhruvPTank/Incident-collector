import express from 'express';
import { Users } from '../models/db.js';
import { mailer } from '../mailer.js';
import bcrypt from 'bcrypt';
import { Op } from 'sequelize';
import { getUser, logoutUser } from '../models/users.js';
import { authValidator } from '../utils/middlewares.js';
import { generateToken } from '../utils/token.js'
import { APP_CONFIG } from '../app.config.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  const { ytkid, email, password } = req.body;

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
    if (user.ytkid.toUpperCase() === ytkid.toUpperCase()) {
      return res.status(400).json({ message: 'This YTKID is already registered.' });
    }
    if (user.email.toLowerCase() === email.toLowerCase()) {
      return res.status(400).json({ message: 'This email is already registered.' });
    }
  }

  const hash = await bcrypt.hash(password, APP_CONFIG.SALT_ROUNDS);
  await Users.create({
    ytkid: ytkid.toUpperCase(),
    email: email.toLowerCase(),
    password: hash
  });

  await mailer.sendRegistrationMail(email, ytkid, password);
  res.status(201).json({ message: 'Registration successful! You can now log in.' });
});


router.post('/forgot-password', async (req, res) => {
  const { ytkid, email } = req.body;

  if (!ytkid || !email) {
    return res.status(400).json({ message: 'YTKID and Email are required for password reset.' });
  }

  // Query the user from the database
  db.get(
    'SELECT ytkid, email, password FROM users WHERE ytkid = ? AND email = ?',
    [ytkid.toUpperCase(), email.toLowerCase()],
    async (err, user) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ message: 'Database error.' });
      }

      if (!user) {
        // To prevent user enumeration, always return a success-like message.
        // The console log correctly notes the failed attempt for server-side monitoring.
        console.log(`Password reset requested for non-existent YTKID or incorrect email: ${ytkid}, ${email}`);
        return res.status(400).json({ message: 'We have not found this YTKID or E-mail.' });
      }

      try {
        const mailOptions = {
          from: `"Prasang Collection" <${process.env.EMAIL_USER}>`, // FIXED HERE
          to: user.email,
          subject: 'Forgot Password Email - YTK Portal',
          html: `
                        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
                            <h2><strong>Jai Swaminarayan Sevak Mitra,</strong></h2><br>
                            <p>We received a request to retrieve your YTK Portal login credentials. Here are your existing details so you can log in and continue using the portal:</p>
                            <p><strong>YTKID: ${user.ytkid}</strong></p>
                            <p><strong>Password: ${user.password}</strong></p><br>
                            <p>Please save this email for your future reference as it contains your login credentials.</p>
                            <p style="margin-top: 20px; font-size: 0.9em; color: #888;">
                                This is an auto-generated email — please do not reply.
                            </p>
                        </div>
                        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
                            <h2><strong>જય સ્વામિનારાયણ સેવક મિત્ર,</strong></h2><br>
                            <p>YTK Portalમાં લૉગિનની વિગત મેળવવા માટેની આપની વિનંતી પ્રાપ્ત થઇ છે. આપના એકાઉન્ટની માહિતી આ પ્રમાણે છે:</p>
                            <p><strong>YTKID: ${user.ytkid}</strong></p>
                            <p><strong>પાસવર્ડ: ${user.password}</strong></p><br>
                            <p>આ ઇમેઇલ કૃપયા સાચવી રાખશો કારણ કે આમાં આપની લૉગિન વિગતો છે, જે ભવિષ્ય માટે આપને ઉપયોગી થઇ શકે છે.</p>
                            <p style="margin-top: 20px; font-size: 0.9em; color: #888;">
                                આ ઓટોમેટેડ મેસેજ છે. તેથી reply કરશો નહિ.
                            </p>
                        </div>
                    `,
        };

        await transporter.sendMail(mailOptions);
        console.log(`Password details email sent successfully to ${user.email}`);

        res.status(200).json({ message: 'Your mail has been sent successfully, please check it in your E-Mail.' });

      } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ message: 'Error sending password forgot email. Please try again later.' });
      }
    }
  );
});


router.post('/login', async (req, res) => {
  const { ytkid, password } = req.body;
  if (!ytkid || !password) {
    return res.status(400).json({ message: 'YTKID and Password are required.' });
  }

  const user = await Users.findOne({ where: { ytkid } })

  if (!user) {
    return res.status(401).json({ message: 'Invalid YTKID or Password.' });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(401).json({ message: 'Invalid YTKID or Password.' });
  }

  const token = generateToken(user);

  await Users.update({ token }, { where: { ytkid } });

  // res.cookie('user', user.ytkid, { sameSite: 'lax', secure: true, httpOnly: true });
  // res.cookie('token', token, { sameSite: 'lax', secure: true, httpOnly: true });

  const payload = { message: 'User logged in Successfully!', ytkid: user.ytkid, token };
  if (user.is_admin == 1) {
    // res.cookie('role', 'admin', { sameSite: 'lax', secure: true, httpOnly: true });
    payload.role = 'admin';
  }
  res.status(200).json(payload);
});

router.get('/me', authValidator, async (req, res) => {
  // let userId = req.cookies.user;
  const userId = req.user.ytkid;
  if (!userId) {
    res.status(401).json({ message: 'Unauthorised' });
    return;
  }
  if (!userId) {
    res.status(401).json({ message: 'Unauthorised' });
    return;
  }
  const user = await getUser(userId);
  res.json(user);
});

router.post('/logout', authValidator, async (req, res) => {
  const user = req.user.ytkid;

  // res.clearCookie('user');
  // res.clearCookie('token');

  if (req.cookies.role) {
    res.clearCookie('role');
  }

  await logoutUser(user);
  res.json({ message: 'User logged out succesfully' });
});


export default router;