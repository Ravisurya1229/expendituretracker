// Placeholder API layer in case you add a backend later.
// For now, kept in sync with localStorage key "expenses:v1".

const STORAGE_KEY = "expenses:v1";

export const loadExpenses = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const saveExpenses = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
};

// Example shape for future REST usage:
// export const fetchExpenses = () => fetch("/api/expenses").then(r => r.json());
