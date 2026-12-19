const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateAuthForm(values, mode = 'login') {
  const errors = {};
  const email = (values.email || '').trim();
  const password = values.password || '';

  if (!email) {
    errors.email = 'Alamat email wajib diisi.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Format alamat email tidak valid.';
  }

  if (!password) {
    errors.password = 'Kata sandi wajib diisi.';
  } else if (password.length < 8) {
    errors.password = 'Kata sandi minimal 8 karakter.';
  }

  if (mode === 'register') {
    if (!values.name || values.name.trim().length < 3) {
      errors.name = 'Nama lengkap minimal 3 karakter.';
    }
    if (values.confirmPassword !== password) {
      errors.confirmPassword = 'Konfirmasi kata sandi tidak cocok.';
    }
  }

  return errors;
}