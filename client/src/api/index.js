import API from './axios';

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const logout = (refreshToken) => API.post('/auth/logout', { refreshToken });
export const refreshTokens = (refreshToken) => API.post('/auth/refresh', { refreshToken });

// User
export const getMe = () => API.get('/users/me');
export const updateMe = (data) => API.put('/users/me', data);
export const updateUserCharity = (data) => API.put('/users/me/charity', data);
export const getScores = () => API.get('/users/me/scores');
export const addScore = (data) => API.post('/users/me/scores', data);
export const updateScore = (id, data) => API.put(`/users/me/scores/${id}`, data);
export const deleteScore = (id) => API.delete(`/users/me/scores/${id}`);
export const changePassword = (data) => API.put('/users/me/password', data);

// Subscriptions
export const checkout = (plan) => API.post('/subscriptions/checkout', { plan });
export const getSubStatus = () => API.get('/subscriptions/status');
export const cancelSub = () => API.post('/subscriptions/cancel');
export const getSubHistory = () => API.get('/subscriptions/history');

// Charities
export const getCharities = (params) => API.get('/charities', { params });
export const getFeaturedCharities = () => API.get('/charities/featured');
export const getCharity = (idOrSlug) => API.get(`/charities/${idOrSlug}`);
export const createCharity = (data) => API.post('/charities', data);
export const adminUpdateCharity = (id, data) => API.put(`/charities/${id}`, data);
export const deleteCharity = (id) => API.delete(`/charities/${id}`);
export const updateCharity = adminUpdateCharity;

// Draws
export const getDraws = () => API.get('/draws');
export const getCurrentDraw = () => API.get('/draws/current');
export const getDraw = (id) => API.get(`/draws/${id}`);
export const createDraw = (data) => API.post('/draws', data);
export const simulateDraw = (id) => API.post(`/draws/${id}/simulate`);
export const publishDraw = (id) => API.post(`/draws/${id}/publish`);

// Winners
export const uploadProof = (drawId, formData) => API.post(`/winners/${drawId}/upload`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const getAdminWinners = () => API.get('/winners');
export const verifyWinner = (drawId, winnerId, data) => API.put(`/winners/${drawId}/${winnerId}/verify`, data);
export const markPayout = (drawId, winnerId) => API.put(`/winners/${drawId}/${winnerId}/payout`);

// Notifications
export const getNotifications = () => API.get('/notifications');
export const markAllRead = () => API.put('/notifications/read-all');
export const markOneRead = (id) => API.put(`/notifications/${id}/read`);
export const deleteNotification = (id) => API.delete(`/notifications/${id}`);

// Admin
export const getAdminStats = () => API.get('/admin/stats');
export const getAdminUsers = (params) => API.get('/admin/users', { params });
export const getAdminUser = (id) => API.get(`/admin/users/${id}`);
export const updateAdminUser = (id, data) => API.put(`/admin/users/${id}`, data);
export const updateAdminUserScores = (id, scores) => API.put(`/admin/users/${id}/scores`, { scores });
export const deactivateUser = (id) => API.delete(`/admin/users/${id}`);
export const getDrawsReport = () => API.get('/admin/reports/draws');
export const getCharitiesReport = () => API.get('/admin/reports/charities');
export const getSubscribers = () => API.get('/admin/subscribers');
export const runPlayerDraw = (data) => API.post('/admin/player-draw', data);
