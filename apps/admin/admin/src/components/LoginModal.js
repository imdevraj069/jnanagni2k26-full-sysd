'use client';

import { useAuthStore } from '@/store/authStore';
import Modal from './Modal';
import Input from './Input';
import Button from './Button';
import { useState } from 'react';

export default function LoginModal() {
  const { showLoginModal, closeLoginModal, login, isLoading } = useAuthStore();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const result = await login(formData.email, formData.password);
    if (!result.success) {
      setError(result.message);
    } else {
      setFormData({ email: '', password: '' });
    }
  };

  return (
    <Modal isOpen={showLoginModal} onClose={closeLoginModal} title="Admin Login">
      {error && (
        <div className="wp-notice wp-notice-error">
          <p className="text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          label="Email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="admin@jnanagni.com"
          required
        />

        <Input
          label="Password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your password"
          required
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={isLoading}
        >
          {isLoading ? 'Logging in...' : 'Login'}
        </Button>
      </form>
    </Modal>
  );
}
