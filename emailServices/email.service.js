import nodemailer from "nodemailer";
import "dotenv/config";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    requireTLS: true,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

export const sendLoginOTPEmail = async ({
    email,
    name,
    otp,
}) => {
    const expiryMinutes = process.env.OTP_EXPIRY_MINUTES || 5;
    const mailOptions = {
        from: `"BNS/Praetorian Security Notification" <${process.env.SMTP_USER}>`,
        to: email,
        subject: "Your Login Verification Code",
        text: `
Hello ${name},

We received a request to sign in to your BNS/Praetorian Account.

Your verification code is:

${otp}

This code is valid for ${expiryMinutes} minutes.

For security reasons, please do not share this code with anyone.

If you did not initiate this login request, you can safely ignore this email.

Regards,
BNS/Praetorian Security Team
`,

html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Login Verification</title>
</head>

<body style="
  margin: 0;
  padding: 0;
  background-color: #f5f6f7;
  font-family: Arial, Helvetica, sans-serif;
">

  <table width="100%" cellpadding="0" cellspacing="0"
    role="presentation"
    style="background-color: #f5f6f7; padding: 35px 15px;">

    <tr>
      <td align="center">

        <table width="100%" cellpadding="0" cellspacing="0"
          role="presentation"
          style="
            max-width: 540px;
            background-color: #ffffff;
            border: 1px solid #e5e7eb;
          ">

          <!-- HEADER -->
          <tr>
            <td style="padding: 30px 36px 24px;">

              <p style="
                margin: 0;
                color: #17212b;
                font-size: 17px;
                font-weight: 700;
                letter-spacing: 0.3px;
              ">
                BNS/Praetorian
              </p>

              <p style="
                margin: 5px 0 0;
                color: #8a929b;
                font-size: 11px;
                letter-spacing: 1.5px;
                text-transform: uppercase;
              ">
                Account Security
              </p>

            </td>
          </tr>

          <tr>
            <td style="padding: 0 36px;">
              <div style="
                height: 1px;
                background-color: #e5e7eb;
              "></div>
            </td>
          </tr>

          <!-- CONTENT -->
          <tr>
            <td style="padding: 34px 36px 36px;">

              <h1 style="
                margin: 0 0 22px;
                color: #17212b;
                font-size: 22px;
                font-weight: 600;
                line-height: 30px;
              ">
                Login verification
              </h1>

              <p style="
                margin: 0 0 14px;
                color: #374151;
                font-size: 14px;
                line-height: 23px;
              ">
                Hello ${name},
              </p>

              <p style="
                margin: 0 0 25px;
                color: #626b75;
                font-size: 14px;
                line-height: 23px;
              ">
                We received a request to sign in to your
                account. Please use the verification
                code below to complete your login.
              </p>

              <!-- VERIFICATION CODE -->
              <p style="
                margin: 0 0 12px;
                color: #6b7280;
                font-size: 11px;
                font-weight: 600;
                letter-spacing: 1.2px;
                text-transform: uppercase;
              ">
                Verification code
              </p>

              <table width="100%" cellpadding="0" cellspacing="0"
                role="presentation"
                style="
                  background-color: #f8f9fa;
                  border: 1px solid #e5e7eb;
                ">

                <tr>
                  <td align="center" style="padding: 22px 15px;">

                    <span style="
                      color: #17212b;
                      font-size: 32px;
                      font-weight: 700;
                      letter-spacing: 9px;
                      padding-left: 9px;
                    ">
                      ${otp}
                    </span>

                  </td>
                </tr>
              </table>

              <p style="
                margin: 18px 0 0;
                color: #626b75;
                font-size: 13px;
                line-height: 22px;
              ">
                This code is valid for
                <strong style="color: #17212b;">
                  ${expiryMinutes} minutes
                </strong>.
                Please do not share it with anyone.
              </p>

              <div style="
                height: 1px;
                background-color: #e5e7eb;
                margin: 28px 0 22px;
              "></div>

              <p style="
                margin: 0;
                color: #7b8490;
                font-size: 12px;
                line-height: 21px;
              ">
                If you did not initiate this login request,
                you can safely ignore this email. No action
                is required.
              </p>

              <p style="
                margin: 25px 0 0;
                color: #374151;
                font-size: 13px;
                line-height: 21px;
              ">
                Regards,<br />
                <strong style="color: #17212b;">
                  BNS/Praetorian Security Team
                </strong>
              </p>

            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="
              padding: 19px 36px;
              background-color: #fafafa;
              border-top: 1px solid #e5e7eb;
            ">

              <p style="
                margin: 0;
                color: #9ca3af;
                font-size: 11px;
                line-height: 18px;
              ">
                This is an automated security notification.
                Please do not reply to this email.
              </p>

            </td>
          </tr>

        </table>

        <p style="
          margin: 18px 0 0;
          color: #a1a1aa;
          font-size: 11px;
          text-align: center;
        ">
          © ${new Date().getFullYear()} BNS/Praetorian. All rights reserved.
        </p>

      </td>
    </tr>
  </table>

</body>
</html>
`,
    };

    await transporter.sendMail(mailOptions);
};

transporter.verify((error, success) => {
    if (error) {
        console.error("SMTP connection failed:", error);
    } else {
        console.log("SMTP server is ready to send emails");
    }
});