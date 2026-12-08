import ApiServer from '../network/response/ApiServer';
import { createAddExpenseRequest } from '../network/request/AddExpenseRequest';
import { createUpdateExpenseRequest } from '../network/request/UpdateExpenseRequest';

const ExpenseService = {
  async addExpense(expenseInput) {
    const payload = createAddExpenseRequest(expenseInput);
    return ApiServer.addExpense(payload);
  },

  async getExpenses(filters = {}) {
    return ApiServer.getExpenses(filters);
  },

  async getExpenseById(id) {
    return ApiServer.getExpenseById(id);
  },

  async updateExpense(id, expenseInput) {
    const payload = createUpdateExpenseRequest(expenseInput);
    return ApiServer.updateExpense(id, payload);
  },

  async deleteExpense(id) {
    return ApiServer.deleteExpense(id);
  },

  async getExpenseSummary({ month, year } = {}) {
    return ApiServer.getExpenseSummary({ month, year });
  },
};

export default ExpenseService;
