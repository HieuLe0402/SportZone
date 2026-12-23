import { usersService } from './users.service.js';

export const usersController = {
  async list(req, res) {
    res.json(await usersService.list(req.validatedQuery));
  },
  async updateStatus(req, res) {
    res.json({ user: await usersService.updateStatus(req.user.id, req.params.id, req.body) });
  },
};
