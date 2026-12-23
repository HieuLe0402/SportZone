import { categoriesService } from './categories.service.js';

export const categoriesController = {
  async list(req, res) {
    const isAdmin = req.user?.role === 'admin';
    res.json(await categoriesService.list(req.validatedQuery, isAdmin));
  },
  async get(req, res) {
    res.json(await categoriesService.get(req.params.id));
  },
  async create(req, res) {
    res.status(201).json(await categoriesService.create(req.body));
  },
  async update(req, res) {
    res.json(await categoriesService.update(req.params.id, req.body));
  },
  async remove(req, res) {
    await categoriesService.remove(req.params.id);
    res.status(204).end();
  },
};
