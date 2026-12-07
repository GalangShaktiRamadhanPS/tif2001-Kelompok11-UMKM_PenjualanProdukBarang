// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthDialog, ResetPasswordDialog } from '../src/App.jsx';

afterEach(cleanup);

describe('login form', () => {
  it('submits the email and password in login mode', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<AuthDialog onClose={vi.fn()} onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText('Email'), 'buyer@example.com');
    await user.type(screen.getByLabelText('Kata sandi'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Masuk ke akun' }));

    expect(onSubmit).toHaveBeenCalledWith(
      { name: '', email: 'buyer@example.com', password: 'secret123' },
      'login',
    );
  });

  it('shows the server error when login fails', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue(new Error('Email atau kata sandi salah.'));

    render(<AuthDialog onClose={vi.fn()} onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText('Email'), 'buyer@example.com');
    await user.type(screen.getByLabelText('Kata sandi'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Masuk ke akun' }));

    expect(await screen.findByRole('alert')).toHaveProperty(
      'textContent',
      'Email atau kata sandi salah.',
    );
  });

  it('requests a local password reset link for the entered email', async () => {
    const user = userEvent.setup();
    const onForgotPassword = vi.fn().mockResolvedValue({
      message: 'Jika email terdaftar, tautan reset akan muncul di terminal backend lokal.',
    });

    render(<AuthDialog onClose={vi.fn()} onSubmit={vi.fn()} onForgotPassword={onForgotPassword} />);
    await user.click(screen.getByRole('button', { name: 'Lupa kata sandi?' }));
    await user.type(screen.getByLabelText('Email'), 'buyer@example.com');
    await user.click(screen.getByRole('button', { name: 'Buat tautan reset' }));

    expect(onForgotPassword).toHaveBeenCalledWith('buyer@example.com');
    expect(await screen.findByRole('status')).toHaveProperty(
      'textContent',
      'Jika email terdaftar, tautan reset akan muncul di terminal backend lokal.',
    );
  });

  it('requires matching passwords before submitting a reset', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ResetPasswordDialog onClose={vi.fn()} onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText('Kata sandi baru'), 'new-secret-123');
    await user.type(screen.getByLabelText('Ulangi kata sandi'), 'different-secret');
    await user.click(screen.getByRole('button', { name: 'Simpan kata sandi baru' }));

    expect(screen.getByRole('alert').textContent).toBe('Konfirmasi kata sandi tidak sama.');
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
