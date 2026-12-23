import { AppError } from '../../utils/AppError.js';
import { toSlug } from '../../utils/slug.js';
import { brandsRepository } from './brands.repository.js';

const notFound = () => new AppError(404, 'NOT_FOUND', 'Không tìm thấy thương hiệu');
const format = (row) => ({ ...row, is_active: Boolean(row.is_active) });

export const brandsService = {
  async list({ page, limit, search, include_inactive, sort }, isAdmin = false) {
    const { rows, total } = await brandsRepository.list({
      page,
      limit,
      search,
      includeInactive: isAdmin && include_inactive,
      sort,
    });
    return { data: rows.map(format), page, limit, total };
  },

  async get(id) {
    const row = await brandsRepository.findById(id);
    if (!row) throw notFound();
    return format(row);
  },

  async create(input) {
    const slug = input.slug || toSlug(input.name);
    try {
      const id = await brandsRepository.create({ ...input, slug });
      return format(await brandsRepository.findById(id));
    } catch (err) {
      if (err?.code === 'ER_DUP_ENTRY') {
        throw new AppError(409, 'SLUG_EXISTS', 'Slug thương hiệu đã tồn tại');
      }
      throw err;
    }
  },

  async update(id, input) {
    await this.get(id);
    try {
      await brandsRepository.update(id, input);
      return format(await brandsRepository.findById(id));
    } catch (err) {
      if (err?.code === 'ER_DUP_ENTRY') {
        throw new AppError(409, 'SLUG_EXISTS', 'Slug thương hiệu đã tồn tại');
      }
      throw err;
    }
  },

  async remove(id) {
    try {
      if (!(await brandsRepository.remove(id))) throw notFound();
    } catch (err) {
      if (err?.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new AppError(409, 'BRAND_IN_USE', 'Không thể xoá thương hiệu đang có sản phẩm');
      }
      throw err;
    }
  },
};
