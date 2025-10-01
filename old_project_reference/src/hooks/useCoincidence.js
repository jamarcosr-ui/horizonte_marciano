
// This hook provides functions to check for and calculate time coincidence events.

const REFERENCE_DATE = new Date(Date.UTC(2000, 0, 6, 0, 0, 0)); // Jan 6, 2000
const COINCIDENCE_PERIOD_DAYS = 37.37479; // The synodic period in Earth days
const SOL_TO_EARTH_DAY_RATIO = 1.0274912527;
const MS_IN_A_DAY = 86400000;
const EPSILON = 1e-9; // For floating point comparisons

/**
 * Calculates the exact moment of time coincidence if it occurs within a given Martian sol.
 * @param {Date} earthDateAtSolStart The Earth date corresponding to the START of the Martian sol.
 * @returns {Date | null} The full Date object of the coincidence moment, or null if none occurs.
 */
export function getCoincidenceTime(earthDateAtSolStart) {
  if (!earthDateAtSolStart || isNaN(earthDateAtSolStart.getTime())) {
    return null;
  }

  const elapsedDaysStart = (earthDateAtSolStart.getTime() - REFERENCE_DATE.getTime()) / MS_IN_A_DAY;
  const elapsedDaysEnd = elapsedDaysStart + SOL_TO_EARTH_DAY_RATIO;
  const p = COINCIDENCE_PERIOD_DAYS;

  const nextCoincidencePointDays = Math.ceil(elapsedDaysStart / p) * p;

  if (nextCoincidencePointDays <= elapsedDaysEnd + EPSILON) {
    return new Date(REFERENCE_DATE.getTime() + nextCoincidencePointDays * MS_IN_A_DAY);
  }

  return null;
}

/**
 * Checks if a Martian sol contains a moment where MTC and UTC time are identical.
 * @param {Date} earthDateAtSolStart The Earth date corresponding to the START of the Martian sol.
 * @returns {boolean} True if it is a coincidence day, false otherwise.
 */
export function isCoincidenceDay(earthDateAtSolStart) {
  return getCoincidenceTime(earthDateAtSolStart) !== null;
}
