import axios from 'src/utils/axios';

class NotificationsApi {
  async getNotifications(params = {}) {
    return await axios.get('/client/client_account/finance/notifications', { params });
  }
}

export const notificationsApi = new NotificationsApi();
