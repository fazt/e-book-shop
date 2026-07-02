import { Resend } from 'resend';

const apiKey = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM || 'E-book Shop <noreply@example.com>';
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

let resend: Resend | null = null;
if (apiKey && apiKey !== 're_...') {
  resend = new Resend(apiKey);
}

async function sendEmail(to: string, subject: string, html: string) {
  if (!resend) {
    console.log(`[Email Mock] To: ${to}, Subject: ${subject}`);
    return;
  }
  const { data, error } = await resend.emails.send({ from, to, subject, html });
  if (error) {
    console.error('[Email Error]', error);
    throw new Error(error.message);
  }
  console.log(`[Email Sent] id=${data?.id} to=${to} subject=${subject}`);
}

export async function sendWelcomeEmail(email: string, name: string) {
  await sendEmail(
    email,
    '¡Bienvenido a E-book Shop!',
    `<h1>¡Hola ${name}!</h1><p>Gracias por registrarte en E-book Shop. Explora nuestro catálogo de e-books.</p><a href="${frontendUrl}/books">Ver catálogo</a>`
  );
}

export async function sendResetPasswordEmail(email: string, token: string) {
  const resetUrl = `${frontendUrl}/reset-password?token=${token}`;
  await sendEmail(
    email,
    'Restablecer contraseña - E-book Shop',
    `<h1>Restablecer contraseña</h1><p>Haz clic en el siguiente enlace para restablecer tu contraseña:</p><a href="${resetUrl}">${resetUrl}</a><p>Este enlace expira en 1 hora.</p>`
  );
}

export async function sendPurchaseConfirmationEmail(
  email: string,
  name: string,
  orderId: string,
  bookTitles: string[]
) {
  await sendEmail(
    email,
    'Confirmación de compra - E-book Shop',
    `<h1>¡Gracias por tu compra, ${name}!</h1><p>Tu pedido #${orderId.slice(-8)} ha sido confirmado.</p><ul>${bookTitles.map((t) => `<li>${t}</li>`).join('')}</ul><p><a href="${frontendUrl}/dashboard/library">Accede a tu biblioteca</a> para descargar tus libros.</p>`
  );
}
