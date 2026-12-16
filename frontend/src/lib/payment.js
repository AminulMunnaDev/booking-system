export const PAYMENT_WINDOW_MINUTES = 10;

export const DEMO_OTP = "123456";

export const PAYMENT_METHODS = [
  {
    value: "BKASH",
    label: "bKash",
    category: "WALLET",
    shortCode: "bK",
    description: "Pay with bKash mobile wallet",
    feeLabel: "Zero fee",
    brandBg: "bg-[#E2136E]",
    brandSoftBg: "bg-pink-50/80",
    brandBorder: "border-[#E2136E]",
    brandText: "text-[#E2136E]",
    brandRing: "ring-[#E2136E]/25",
  },
  {
    value: "NAGAD",
    label: "Nagad",
    category: "WALLET",
    shortCode: "Ng",
    description: "Pay with Nagad mobile wallet",
    feeLabel: "Zero fee",
    brandBg: "bg-[#F6921E]",
    brandSoftBg: "bg-orange-50/80",
    brandBorder: "border-[#F6921E]",
    brandText: "text-[#D97706]",
    brandRing: "ring-[#F6921E]/25",
  },
  {
    value: "ROCKET",
    label: "Rocket",
    category: "WALLET",
    shortCode: "Rk",
    description: "Pay with Rocket mobile banking",
    feeLabel: "Zero fee",
    brandBg: "bg-[#8C3494]",
    brandSoftBg: "bg-purple-50/80",
    brandBorder: "border-[#8C3494]",
    brandText: "text-[#8C3494]",
    brandRing: "ring-[#8C3494]/25",
  },
  {
    value: "UPAY",
    label: "Upay",
    category: "WALLET",
    shortCode: "Up",
    description: "Pay with Upay digital wallet",
    feeLabel: "Zero fee",
    brandBg: "bg-[#0054A6]",
    brandSoftBg: "bg-sky-50/80",
    brandBorder: "border-[#0054A6]",
    brandText: "text-[#0054A6]",
    brandRing: "ring-[#0054A6]/25",
  },
  {
    value: "CARD",
    label: "Card",
    category: "CARD",
    shortCode: "CD",
    description: "Debit or credit card (Visa / Mastercard)",
    feeLabel: "Instant",
    brandBg: "bg-slate-900",
    brandSoftBg: "bg-emerald-50/80",
    brandBorder: "border-emerald-600",
    brandText: "text-emerald-700",
    brandRing: "ring-emerald-600/20",
  },
];

const METHOD_MAP = Object.fromEntries(PAYMENT_METHODS.map((m) => [m.value, m]));

export function getPaymentMethod(method) {
  return METHOD_MAP[method] || PAYMENT_METHODS[0];
}

export function methodLabel(method) {
  return METHOD_MAP[method]?.label || method || "-";
}

// Formats card input visually as groups of 4 digits while keeping wallet numbers clean
export function formatAccountInput(method, raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (method === "CARD") {
    return digits.slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
  }
  return digits.slice(0, 11);
}

// Masks sensitive digits for locked/verified display
export function maskAccountNumber(method, raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (method === "CARD") {
    const tail = digits.slice(-4);
    return `•••• •••• •••• ${tail}`;
  }
  if (digits.length >= 7) {
    return `${digits.slice(0, 3)}••••${digits.slice(-4)}`;
  }
  return digits;
}

// Validates the entered mobile wallet number or card number for the demo checkout
export function validateAccountNumber(method, raw) {
  const digits = String(raw || "").replace(/[\s-]/g, "");
  if (method === "CARD") {
    if (!/^\d{12,19}$/.test(digits)) return "Enter a valid card number (12-19 digits)";
    return "";
  }
  if (!/^01\d{9}$/.test(digits)) return "Enter a valid 11-digit mobile number (01XXXXXXXXX)";
  return "";
}

// Formats an ISO timestamp in Bangladesh time (UTC+6)
export function formatDateTime(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Dhaka",
  });
}

// Formats remaining seconds as MM:SS
export function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
