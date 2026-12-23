import { itemsService } from './items.service.js';

export const itemsController = {
  async list(req, res) {
    res.json(await itemsService.list(req.user.id, req.validatedQuery));
  },
  async get(req, res) {
    res.json(await itemsService.get(req.user.id, req.params.id));
  },
  async create(req, res) {
    res.status(201).json(await itemsService.create(req.user.id, req.body));
  },
  async update(req, res) {
    res.json(await itemsService.update(req.user.id, req.params.id, req.body));
  },
  async remove(req, res) {
    await itemsService.remove(req.user.id, req.params.id);
    res.status(204).end();
  },
};
