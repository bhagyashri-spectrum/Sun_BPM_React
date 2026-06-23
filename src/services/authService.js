import api from './api';

/**
 * Login API — matches Dart:
 * POST /api/auth/login?em_emp_code=X&em_password=Y
 */
export async function loginApi(username, password) {
  const response = await api.post(
    `/api/auth/login?em_emp_code=${encodeURIComponent(username)}&em_password=${encodeURIComponent(password)}`
  );
  return response.data;
}

/**
 * Fetch grouped menus — matches Dart:
 * POST /api/menus/grouped-menus  body: allowedMenus[]
 */
export async function fetchGroupedMenus(allowedMenus) {
  const response = await api.post('/api/menus/grouped-menus', allowedMenus);
  return response.data;
}
