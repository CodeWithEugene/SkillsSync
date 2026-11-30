import nextVitals from "eslint-config-next/core-web-vitals"

const eslintConfig = [
  ...nextVitals,
  {
    ignores: [
      "node_modules/**",
      "coverage/**",
      "contracts/**",
      "scripts/**",
      "data/**",
    ],
  },
]

export default eslintConfig
