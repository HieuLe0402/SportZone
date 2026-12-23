import { AppError } from '../../utils/AppError.js';
import { toSlug } from '../../utils/slug.js';
import { categoriesRepository } from './categories.repository.js';

const notFound = () => new AppError(404, 'NOT_FOUND', 'Không tìm thấy danh mục');
const format = (row) => ({ ...row, is_active: Boolean(row.is_active) });

export const categoriesService = {
  async list({ page, limit, search, include_inactive, sort }, isAdmin = false) {
    const { rows, total } = await categoriesRepository.list({
      page,
      limit,
      search,
      includeInactive: isAdmin && include_inactive,
      sort,
    });
    return { data: rows.map(format), page, limit, total };
  },

  async get(id) {
    const row = await categoriesRepository.findById(id);
    if (!row) throw notFound();
    return format(row);
  },

  async create(input) {
    const slug = input.slug || toSlug(input.name);
    try {
      const id = await categoriesRepository.create({ ...input, slug });
      return format(await categoriesRepository.findById(id));
    } catch (err) {
      if (err?.code === 'ER_DUP_ENTRY') {
        throw new AppError(409, 'SLUG_EXISTS', 'Slug danh mục đã tồn tại');
      }
      throw err;
    }
  },

  async update(id, input) {
    await this.get(id);
    try {
      await categoriesRepository.update(id, input);
      return format(await categoriesRepository.findById(id));
    } catch (err) {
      if (err?.code === 'ER_DUP_ENTRY') {
        throw new AppError(409, 'SLUG_EXISTS', 'Slug danh mục đã tồn tại');
      }
      throw err;
    }
  },

  async remove(id) {
    try {
      if (!(await categoriesRepository.remove(id))) throw notFound();
    } catch (err) {
      if (err?.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new AppError(409, 'CATEGORY_IN_USE', 'Không thể xoá danh mục đang có sản phẩm');
      }
      throw err;
    }
  },
};
