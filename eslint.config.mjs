import tseslint from "typescript-eslint";

export default [
  { ignores: ["dist/**", "coverage/**", "test-results/**", "artifacts/**"] },
  ...tseslint.configs.recommended,
];
