import { statsService } from './stats.service.js';

export const statsController = {
  async dashboard(_req, res) {
    res.json(await statsService.getDashboardStats());
  },
};
