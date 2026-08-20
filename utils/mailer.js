import nodemailer from 'nodemailer';

export const sendVerificationEmail = async (email, token) => {
  let transporter;

  // Cek apakah konfigurasi SMTP ada di file .env
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Fallback: Membuat akun testing otomatis dengan Ethereal Email (sangat berguna untuk development)
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log(`[SMTP] Menggunakan Ethereal Test Account: ${testAccount.user}`);
    } catch (err) {
      console.error('Gagal membuat akun tes SMTP. Pesan log email dibypass ke konsol:', err);
      console.log(`[EMAIL BYPASS] Tujuan: ${email} | Token: ${token}`);
      return;
    }
  }

  // Tautan yang akan diklik user di email
  const verificationLink = `http://localhost:5000/api/auth/verifikasi-email?token=${token}`;

  const mailOptions = {
    from: '"Chill Movie App" <noreply@chillapp.com>',
    to: email,
    subject: 'Verifikasi Akun - Chill Movie App',
    text: `Halo! Silakan verifikasi akun Anda dengan mengklik tautan berikut: ${verificationLink}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
        <h2 style="color: #09AA29; text-align: center;">Verifikasi Akun Chill</h2>
        <p>Halo,</p>
        <p>Terima kasih telah mendaftar di Chill Movie App. Silakan klik tombol di bawah ini untuk memverifikasi akun Anda:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationLink}" style="background-color: #09AA29; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Verifikasi Email</a>
        </div>
        <p>Jika tombol di atas tidak berfungsi, salin dan tempel tautan berikut ke browser Anda:</p>
        <p><a href="${verificationLink}">${verificationLink}</a></p>
        <hr style="border: 0; border-top: 1px solid #eee; margin-top: 30px;" />
        <p style="font-size: 12px; color: #888; text-align: center;">Jika Anda tidak merasa mendaftar di aplikasi kami, abaikan email ini.</p>
      </div>
    `,
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(`[Email] Berhasil dikirim! MessageID: ${info.messageId}`);
  
  // Jika memakai Ethereal Email, ini akan menampilkan link untuk melihat tampilan email asli di browser
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log(`[Email] Link Pratinjau Email: ${previewUrl}`);
  }
};
