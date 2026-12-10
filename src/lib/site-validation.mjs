const internationalNumber = /^\+[1-9]\d{7,14}$/;
const clockTime = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

/** @param {unknown} value */
export function phoneError(value) {
  if (typeof value !== "string" || !internationalNumber.test(value)) {
    return "Enter an international phone number, such as +8801911678797.";
  }
}

/** @param {unknown} value */
export function clockError(value) {
  if (typeof value !== "string" || !clockTime.test(value)) {
    return "Enter a time in 24-hour HH:MM format, such as 09:00.";
  }
}

/** @param {unknown} opens @param {unknown} closes */
export function hoursOrderError(opens, closes) {
  if (typeof opens === "string" && typeof closes === "string" &&
      !clockError(opens) && !clockError(closes) && opens >= closes) {
    return "Closing time must be later than opening time.";
  }
}

/** @param {unknown} value */
export function fareError(value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return "Enter a finite fare of 0 or more.";
  }
}

export const fareKeys = /** @type {const} */ (["base", "perKm", "minimum"]);

/** @param {unknown} value */
export function anchorError(value) {
  if (typeof value !== "string" || !/^#[a-z][a-z0-9-]*$/.test(value)) {
    return "Enter a section link like #book (a # followed by lowercase letters, numbers or hyphens).";
  }
}

/** @param {string} tel */
export function displayPhone(tel) {
  return tel.replace(/^(\+880)(1\d{3})(\d{6})$/, "$1 $2-$3");
}
