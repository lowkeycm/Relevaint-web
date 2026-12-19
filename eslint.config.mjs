import { defineConfig, globalIgnores } from "eslint/config";
import { fixupPluginRules } from "@eslint/compat";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// These three plugins in Next's preset still target the ESLint 9 rule API.
// Retire these adapters and the Next preset override when all three support 10.
function adaptNextPlugins(config) {
  if (!config.plugins) return config;
  const plugins = { ...config.plugins };
  for (const name of ["react", "import", "jsx-a11y"]) {
    if (plugins[name]) plugins[name] = fixupPluginRules(plugins[name]);
  }
  return { ...config, plugins };
}

const eslintConfig = defineConfig([
  ...nextVitals.map(adaptNextPlugins),
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    files: ["components/ui/**/*.{ts,tsx}", "hooks/use-mobile.ts"],
    rules: {
      // These files are vendored verbatim from shadcn@4.17.0. Keep the
      // registry source intact while applying the stricter rules to Site code.
      "@typescript-eslint/no-unused-vars": "off",
      "react-hooks/purity": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);

export default eslintConfig;
