const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const priorities = ["Low", "Medium", "High"];
const statuses = ["Pending", "In Progress", "Completed"];

function isValidDueDate(value) {
  if (typeof value !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

function isPasswordLengthValid(password) {
  return Buffer.byteLength(password, "utf8") <= 72;
}

export function isRequestObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function validateRegistration(body) {
  if (!isRequestObject(body)) return "Request body must be a JSON object";
  if (typeof body.name !== "string" || !body.name.trim()) return "Name is required";
  if (body.name.trim().length > 60) return "Name must be at most 60 characters";
  if (typeof body.email !== "string" || !body.email.trim()) return "Email is required";
  const email = body.email.trim();
  if (email.length > 254 || !emailPattern.test(email)) return "A valid email is required";
  if (typeof body.password !== "string" || !body.password) return "Password is required";
  if (body.password.length < 8) return "Password must be at least 8 characters";
  if (!isPasswordLengthValid(body.password)) return "Password must be at most 72 bytes";
  return null;
}

export function validateLogin(body) {
  if (!isRequestObject(body)) return "Request body must be a JSON object";
  if (typeof body.email !== "string" || !body.email.trim()) return "Email is required";
  const email = body.email.trim();
  if (email.length > 254 || !emailPattern.test(email)) return "A valid email is required";
  if (typeof body.password !== "string" || !body.password) return "Password is required";
  if (!isPasswordLengthValid(body.password)) return "Password must be at most 72 bytes";
  return null;
}

export function validateTask(body, partial = false) {
  if (!isRequestObject(body)) return "Request body must be a JSON object";
  const fields = ["title", "description", "priority", "status", "dueDate"];
  if (partial && !fields.some((field) => body[field] !== undefined)) {
    return "At least one task field is required";
  }
  if (!partial && (typeof body.title !== "string" || !body.title.trim())) {
    return "Title is required";
  }
  if (body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim() || body.title.trim().length > 120) {
      return "Title must be between 1 and 120 characters";
    }
  }
  if (body.description !== undefined &&
      (typeof body.description !== "string" || body.description.length > 1000)) {
    return "Description must be a string of at most 1000 characters";
  }
  if (body.priority !== undefined && !priorities.includes(body.priority)) return "Invalid priority";
  if (body.status !== undefined && !statuses.includes(body.status)) return "Invalid status";
  if (body.dueDate !== undefined && body.dueDate !== null &&
      (typeof body.dueDate !== "string" || !isValidDueDate(body.dueDate.trim()))) {
    return "Invalid due date";
  }
  return null;
}

export function validateTaskFilters(query) {
  if (query.status !== undefined && !statuses.includes(query.status)) return "Invalid status filter";
  if (query.priority !== undefined && !priorities.includes(query.priority)) return "Invalid priority filter";
  if (query.search !== undefined &&
      (typeof query.search !== "string" || query.search.length > 100)) {
    return "Search must be at most 100 characters";
  }
  return null;
}
