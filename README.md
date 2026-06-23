# Sun BPM — React Frontend

A complete React JSX rebuild of the Sun BPM Dart/Flutter frontend. All business logic, API flow, validations, and navigation are preserved exactly from the original Dart implementation.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + JSX |
| Routing | React Router v6 |
| HTTP | Axios |
| Notifications | React Toastify |
| Styling | CSS files (no Tailwind/styled-components) |
| State | React hooks + Context API |

---

## Project Structure

```
src/
├── components/
│   ├── Sidebar.jsx         # Mirrors Dart SidebarPage
│   └── Sidebar.css
├── context/
│   ├── AuthContext.jsx     # Replaces Dart SharedPreferences/UserStorage
│   └── ThemeContext.jsx    # Dark/light theme (replaces Dart MyApp.themeNotifier)
├── layouts/
│   ├── MainLayout.jsx      # Persistent sidebar + topbar shell
│   └── MainLayout.css
├── pages/
│   ├── Login/
│   │   ├── Login.jsx       # Mirrors Dart LoginPage exactly
│   │   └── Login.css
│   ├── Dashboard/
│   │   ├── Dashboard.jsx   # Mirrors Dart HomePage exactly
│   │   └── Dashboard.css
│   ├── SubMenu/
│   │   ├── SubMenu.jsx     # Mirrors Dart SubMenuPage + SecondFormController
│   │   └── SubMenu.css
│   ├── Settings/
│   │   └── Settings.jsx    # Mirrors Dart SettingsPage
│   └── About/
│       └── About.jsx
├── services/
│   ├── api.js              # Axios instance + interceptors
│   ├── authService.js      # Login + menu fetch APIs
│   └── formService.js      # Mirrors Dart FormService + FormApi exactly
├── hooks/
│   └── useDebounce.js      # Debounce hook for search APIs
├── routes/
│   └── AppRoutes.jsx       # Protected + guest-only routes
└── styles/
    └── global.css          # CSS variables, theme tokens, animations
```

---

## API Flow (mirrors Dart exactly)

### Login Flow
1. `POST /api/auth/login?em_emp_code=X&em_password=Y`
2. Save user to `sessionStorage` (replaces Dart SharedPreferences)
3. `POST /api/menus/grouped-menus` with `allowedMenus[]` from login response
4. Store `menuData` + `loginInfo` in AuthContext
5. Navigate to `/dashboard`

### Form Load Flow (matches Dart FormService.fetchFormBundle)
1. `GET /form-structure/form/{processId}` → extract `formData` + `tableName`
2. `GET /form-structure/{processId}/conditions` → extract conditions
3. If `tableName` is generic → `GET /form-structure/{workflowId}/form-structure`
4. Optional: `GET /api/dynamic-query/column?tableAndColumn=SubContractorMaster.FullName`

### SubMenu Navigation (matches Dart SecondFormController)
1. On card tap: `GET /api/workflow/first-process?workflowId=X`
2. If `apiProcessId === menu.process` → navigate to FormPage
3. Else → navigate to SecondFormEntryPage

### FormApi Methods (all preserved)
- `getDropdownOptions(validation)` — slash-list or API
- `searchOptions(validation, keyword)` — autocomplete search
- `handleOnChange(processId, changedField, value)` — LOAD/PAGELOAD
- `handleReload(params)` — RELOAD/PAGERELOAD
- `fetchFieldEffects(processId, value, tableField)` — ENABLE/DISABLE
- `submitDynamicInsert(tableName, values)` — form submit
- `callThirdPartyAPI(processId, response)` — post-submit hook
- `evaluateRules(processId, workflowId, values)` — business rules
- `processWorkflowAction(params)` — workflow action
- `callWorkflowCompleteApi(params)` — workflow complete
- `getPrimeResponsibleEmployee(params)` — prime employee lookup
- `uploadDocument(params)` — document upload (multipart)
- `insertWorkflowTracking(params)` — workflow tracking insert

---

## Setup

```bash
# Install dependencies
npm install

# Set backend URL (default: http://localhost:8082)
echo "REACT_APP_API_URL=http://your-backend:5570" > .env

# Start dev server
npm start
```

---

## Dark/Light Theme

- Toggled via sidebar or Settings page
- Persisted to `localStorage` as `sun_bpm_theme`
- CSS variables drive all color tokens — `[data-theme="dark"]` overrides applied to `:root`

---

## Secure Storage

- Login session stored in **`sessionStorage`** (cleared on tab close)
- Keys prefixed with `sun_bpm_` to avoid collisions
- No sensitive data stored in `localStorage` (only theme preference)
- Axios interceptor normalizes all API errors

---

## Adding More Screens

Each new Dart file you upload follows the same pattern:

1. Read the Dart file and identify all APIs, validations, and navigation logic
2. Create `src/pages/<PageName>/<PageName>.jsx` + `<PageName>.css`
3. Add the route to `src/routes/AppRoutes.jsx`
4. Add any new API methods to `src/services/formService.js`
