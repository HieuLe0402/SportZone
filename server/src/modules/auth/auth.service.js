import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import { usersRepository } from '../users/users.repository.js';

const DUMMY_HASH = bcrypt.hashSync('dummy-password', 10);

const toPublic = ({ password_hash: _omit, ...user }) => ({
  ...user,
  is_active: Boolean(user.is_active),
});

const signToken = (user) =>
  jwt.sign({ sub: String(user.id), role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

const emailTaken = () => new AppError(409, 'EMAIL_TAKEN', 'Email đã được đăng ký');

export const authService = {
  async register({ email, password, name, phone, default_address }) {
    if (await usersRepository.findByEmail(email)) throw emailTaken();
    const passwordHash = await bcrypt.hash(password, 10);
    let id;
    try {
      id = await usersRepository.create({
        email,
        passwordHash,
        name,
        phone: phone || null,
        defaultAddress: default_address || null,
      });
    } catch (err) {
      if (err?.code === 'ER_DUP_ENTRY') throw emailTaken();
      throw err;
    }
    const user = await usersRepository.findById(id);
    return { user: toPublic(user), token: signToken(user) };
  },

  async login({ email, password }) {
    const user = await usersRepository.findByEmail(email);
    const ok = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
    if (!user || !ok) throw new AppError(401, 'INVALID_CREDENTIALS', 'Email hoặc mật khẩu không đúng');
    if (!user.is_active) {
      throw new AppError(403, 'ACCOUNT_LOCKED', 'Tài khoản của bạn đã bị khoá, vui lòng liên hệ quản trị viên');
    }
    return { user: toPublic(user), token: signToken(user) };
  },

  async me(userId) {
    const user = await usersRepository.findById(userId);
    if (!user) throw new AppError(401, 'UNAUTHORIZED', 'Tài khoản không còn tồn tại');
    return toPublic(user);
  },

  async updateProfile(userId, input) {
    await usersRepository.updateProfile(userId, input);
    const user = await usersRepository.findById(userId);
    if (!user) throw new AppError(401, 'UNAUTHORIZED', 'Tài khoản không còn tồn tại');
    return toPublic(user);
  },
};
