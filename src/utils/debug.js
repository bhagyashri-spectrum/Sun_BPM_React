export const DEBUG = true;

export function logDebug(title, data) {
  if (!DEBUG) return;

  console.log(
    `%c[DEBUG] ${title}`,
    "color:#00bcd4;font-weight:bold;",
    data
  );
}

export function logError(title, error) {
  console.error(
    `%c[ERROR] ${title}`,
    "color:red;font-weight:bold;",
    error
  );
}