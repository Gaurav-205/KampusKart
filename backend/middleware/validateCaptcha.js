
const axios = require('axios');
const { ServiceError } = require('../services/serviceError');
const { isRecaptchaEnabled } = require('../config/passport');

const verifyCaptcha = async (req, res, next) => {
    if (!isRecaptchaEnabled) return next();

    const captchaToken = req.body.captchaToken;

    if (!captchaToken) {
        return res.status(400).json({
            message: 'Recaptcha token required',
        });
    }

    try {
        const params = new URLSearchParams();

        params.append('secret', process.env.RECAPTCHA_SECRET);
        params.append('response', captchaToken);

        const response = await axios.post(
            'https://www.google.com/recaptcha/api/siteverify',
            params,
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                timeout: 5000,
            }
        );

        if (response.data.success === true) {
            return next();
        }

        return res.status(400).json({
            message: 'CAPTCHA verification failed',
        });

    } catch (error) {
        return next(new ServiceError('Failed to verify reCAPTCHA', 500));
    }
};

module.exports = {
    verifyCaptcha
};
