// Validate the entire public request before creating any Cognito users.
import { allowedMatrix, hallViolator } from "./engine.mjs";

// Older clients post {} for the original, ready-to-play example.
const example = {
  name: "Class of '22 Secret Santa", budget: 800, exchangeDate: "2026-12-25", exclusions: [[1, 2], [2, 1]],
  participants: [
    { name: "You (judge)", city: "Bengaluru", wish: [] },
    { name: "Meera", city: "Delhi", wish: ["Hand-block printed scarf", "Darjeeling first flush"] },
    { name: "Kabir", city: "Pune", wish: ["Mechanical keyboard keycaps", "Board game: Ticket to Ride"] },
    { name: "Diya", city: "Kochi", wish: ["Plum cake from a Kochi bakery", "Film camera roll"] },
    { name: "Rohan", city: "Hyderabad", wish: ["Hyderabadi biryani masala kit", "Running headband"] },
  ],
};

function requireFields(value, keys) {
  if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).some((key) => !keys.includes(key))) {
    throw new Error("Unexpected field in the judge setup.");
  }
}

function text(value, label, limit) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > limit || /[\x00-\x1f\x7f]/.test(value)) {
    throw new Error(`${label} must be between 1 and ${limit} characters.`);
  }
  return value.trim();
}

export function demoConfig({ body, isBase64Encoded }) {
  const raw = isBase64Encoded && body ? Buffer.from(body, "base64").toString("utf8") : body;
  const input = raw ? JSON.parse(raw) : {};
  requireFields(input, ["name", "budget", "exchangeDate", "participants", "exclusions"]);
  if (!Object.keys(input).length) return example;

  const { budget, exchangeDate, participants, exclusions = [] } = input;
  const name = text(input.name, "Group name", 80);
  if (!Number.isFinite(budget) || budget <= 0 || budget > Number.MAX_SAFE_INTEGER) {
    throw new Error("Enter a positive gift budget.");
  }
  if (typeof exchangeDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(exchangeDate) ||
      !Number.isFinite(Date.parse(exchangeDate)) || new Date(exchangeDate).toISOString().slice(0, 10) !== exchangeDate) {
    throw new Error("Choose a valid exchange date.");
  }
  if (!Array.isArray(participants) || participants.length < 3 || participants.length > 5) {
    throw new Error("Judge mode needs 3 to 5 participants, including you.");
  }
  const seats = participants.map((participant, index) => {
    requireFields(participant, ["name", "wish"]);
    const { wish = [] } = participant;
    if (!Array.isArray(wish) || wish.length > 3) throw new Error("Add up to three wishes per person.");
    return {
      name: text(participant.name, "Participant name", 60),
      city: `Seat 0${index + 1}`,
      wish: wish.map((item) => text(item, "Gift idea", 100)),
    };
  });

  const n = seats.length;
  if (!Array.isArray(exclusions) || exclusions.length > n * (n - 1)) throw new Error("Invalid gifting rules.");
  const seen = new Set();
  for (const pair of exclusions) {
    if (!Array.isArray(pair) || pair.length !== 2 || pair.some((i) => !Number.isInteger(i) || i < 0 || i >= n) || pair[0] === pair[1]) {
      throw new Error("Choose two different participants for each rule.");
    }
    const key = pair.join(",");
    if (seen.has(key)) throw new Error("Remove duplicate gifting rules.");
    seen.add(key);
  }
  if (hallViolator(allowedMatrix(n, exclusions))) throw new Error("No valid draw exists. Remove a rule and try again.");
  return { name, budget, exchangeDate, participants: seats, exclusions };
}
