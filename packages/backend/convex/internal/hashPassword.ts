// Use Web Crypto when available (globalThis.crypto.getRandomValues) to avoid
// importing Node's `crypto` module. Fall back to Math.random when not
// available (less secure but avoids hard dependency).
function randomBytesSafe(len = 1) {
  if (typeof globalThis?.crypto?.getRandomValues === "function") {
    const arr = new Uint8Array(len);
    globalThis.crypto.getRandomValues(arr);
    return arr;
  }

  // Fallback: not cryptographically secure, used only if Web Crypto isn't
  // available in the runtime.
  const arr = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    arr[i] = Math.floor(Math.random() * 256);
  }
  return arr;
}

import { v } from "convex/values";
import { Scrypt } from "lucia";
import { internalAction } from "../_generated/server";

export const hashPassword = internalAction({
  args: { password: v.optional(v.string()) },
  handler: async (ctx, { password }) => {
    //Generate a secure random password that satisfies common requirements
    const generatePassword = (len = 12) => {
      {
        const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const lower = "abcdefghijklmnopqrstuvwxyz";
        const digits = "0123456789";
        const specials = "!@#$%^&*()_-+=<>?";
        const all = upper + lower + digits + specials;

        // ensure at least one of each required type
        const pwd = [] as string[];
        pwd.push(upper[randomBytesSafe(1)[0] % upper.length]);
        pwd.push(lower[randomBytesSafe(1)[0] % lower.length]);
        pwd.push(digits[randomBytesSafe(1)[0] % digits.length]);
        pwd.push(specials[randomBytesSafe(1)[0] % specials.length]);

        while (pwd.length < len) {
          pwd.push(all[randomBytesSafe(1)[0] % all.length]);
        }

        // simple shuffle
        for (let i = pwd.length - 1; i > 0; i--) {
          const j = randomBytesSafe(1)[0] % (i + 1);
          const t = pwd[i];
          pwd[i] = pwd[j];
          pwd[j] = t;
        }
        return pwd.join("");
      }
    };

    const scrypt = new Scrypt();

    if (!password) password = generatePassword(16);
    const secret = await scrypt.hash(password);

    return { secret, password };
  },
});
