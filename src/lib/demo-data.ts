export const passwordRules = [
  { label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { label: "One number", test: (v: string) => /[0-9]/.test(v) },
];

export const bdDistricts = [
  "Dhaka",
  "Gazipur",
  "Narayanganj",
  "Chattogram",
  "Cox's Bazar",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
  "Kushtia",
  "Jessore",
  "Bogura",
  "Comilla",
  "Dinajpur",
  "Pabna",
  "Faridpur",
  "Noakhali",
  "Tangail",
].sort();
