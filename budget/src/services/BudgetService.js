import ApiServer from '../network/response/ApiServer';
import { createBudgetRequest } from '../network/request/BudgetRequest';

const BudgetService = {
  async createBudget({ amount, month, year }) {
    const payload = createBudgetRequest({ amount, month, year });
    return ApiServer.createBudget(payload);
  },

  async updateBudget({ amount, month, year }) {
    const payload = createBudgetRequest({ amount, month, year });
    return ApiServer.updateBudget(payload);
  },

  async getBudget({ month, year } = {}) {
    return ApiServer.getBudget({ month, year });
  },

  async getBudgetSummary({ month, year } = {}) {
    return ApiServer.getBudgetSummary({ month, year });
  },

  async getDashboard({ month, year } = {}) {
    return ApiServer.getDashboard({ month, year });
  },
};

export default BudgetService;
