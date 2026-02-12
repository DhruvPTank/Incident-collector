import nodemailer from 'nodemailer';
import { APP_CONFIG } from './app.config.js';

/**
 * generate registration html template
 * @param {string} ytkid YTKID of user
 * @param {string} password password of user
 * @returns registration email html template
 */
const registrationTemplate = (ytkid, password) => {
    return `<div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2><strong>Jai Swaminarayan Sevak Mitra,</strong></h2><br>
        <p>Thank you for registering on the YTK Portal. Your account has been successfully created. Here are your login credentials:</p>
        <p><strong>YTKID: ${ytkid}</strong></p>
        <p><strong>PASSWORD: ${password}</strong></p><br>
        <p>Please save this email for your future reference as it contains your login credentials.</p>
        <p style="margin-top: 20px; font-size: 0.9em; color: #888;">
            This is an auto-generated email — please do not reply.
        </p>
    </div>
    <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2><strong>જય સ્વામિનારાયણ સેવક મિત્ર,</strong></h2><br>
        <p>YTK Portal પર નોંધણી કરવા બદલ આભાર. તમારું એકાઉન્ટ સફળતાપૂર્વક બનાવવામાં આવ્યું છે. તમારી લૉગિન વિગતો આ પ્રમાણે છે:</p>
        <p><strong>YTKID: ${ytkid}</strong></p>
        <p><strong>PASSWORD: ${password}</strong></p><br>
        <p>આ ઇમેઇલ કૃપયા સાચવી રાખશો કારણ કે આમાં આપની લૉગિન વિગતો છે, જે ભવિષ્ય માટે આપને ઉપયોગી થઇ શકે છે.</p>
        <p style="margin-top: 20px; font-size: 0.9em; color: #888;">
            આ ઓટોમેટેડ મેસેજ છે. તેથી reply કરશો નહિ.
        </p>
    </div>`;
}


const transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
        user: APP_CONFIG.EMAIL_USER,
        pass: APP_CONFIG.EMAIL_PASS
    }
});

class Mailer {

    static #instance;
    constructor(user, password) {
        if (Mailer.#instance) {
            return Mailer.#instance;
        }

        this.enableEmail = user && password;

        if (!this.enableEmail) {
            console.error('email is not setup. Email functionality won\'t work');
            this.user = null;
            this.password = null;
            Mailer.#instance = this;
            return this;
        }


        this.user = user;
        this.password = password;
        Mailer.#instance = this;
    }

    /**
     * send email after registration
     * @param {string} email user email
     * @param {string} ytkid YTKID of user
     * @param {password} password password of user
     * @returns {Promise<boolean>} `true` if email sending success, `false` if email sending failure
     */
    async sendRegistrationMail(email, ytkid, password) {
        if (!this.enableEmail) {
            console.error('Email is not setup. Skipping sending email...');
            return false;
        }
        try {
            const mailOptions = {
                from: `"Prasang Collection" <${this.user}>`,
                to: email,
                subject: 'Registration Successful - YTK Portal',
                html: registrationTemplate(ytkid, password)
            };
            await transporter.sendMail(mailOptions);
            console.log(`Registration email sent to ${email}`);
            return true;
        } catch (mailError) {
            console.error('Error sending registration email:', mailError);
            return false
        }
    }
}

export const mailer = new Mailer(APP_CONFIG.EMAIL_USER, APP_CONFIG.EMAIL_PASS);
