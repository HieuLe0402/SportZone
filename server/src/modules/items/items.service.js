import { AppError } from '../../utils/AppError.js';
import { itemsRepository } from './items.repository.js';

const notFound = () => new AppError(404, 'NOT_FOUND', 'Không tìm thấy item');

export const itemsService = {
  async list(ownerId, { page, limit }) {
    const { rows, total } = await itemsRepository.list(ownerId, { page, limit });
    return { data: rows, page, limit, total };
  },

  async get(ownerId, id) {
    const item = await itemsRepository.findOne(ownerId, id);
    if (!item) throw notFound();
    return item;
  },

  async create(ownerId, input) {
    const id = await itemsRepository.create(ownerId, input);
    return itemsRepository.findOne(ownerId, id);
  },

  async update(ownerId, id, input) {
    await this.get(ownerId, id); // 404 nếu không có / không phải của user
    await itemsRepository.update(ownerId, id, input);
    return itemsRepository.findOne(ownerId, id);
  },

  async remove(ownerId, id) {
    if (!(await itemsRepository.remove(ownerId, id))) throw notFound();
  },
};
