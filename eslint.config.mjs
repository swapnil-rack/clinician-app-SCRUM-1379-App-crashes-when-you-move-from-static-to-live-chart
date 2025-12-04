// eslint.config.mjs
import js from "@eslint/js";
import react from "eslint-plugin-react";
import reactNative from "eslint-plugin-react-native";
import prettier from "eslint-plugin-prettier";
import importPlugin from "eslint-plugin-import";
import sonarjs from "eslint-plugin-sonarjs";
const prettierConfig = (await import("eslint-config-prettier")).default;

export default [
  js.configs.recommended,
  prettierConfig,
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: { jsx: true },
      }
    },
    plugins: {
      react,
      "react-native": reactNative,
      prettier,
      import: importPlugin,
      sonarjs
    },
    rules: {
      // Enable recommended rules from the plugin
      ...sonarjs.configs.recommended.rules,
      "react/jsx-uses-vars": "error",
      "no-undef": "off",
      "react/no-nested-conditional": "off",
      "react/react-in-jsx-scope": "off",  // Not needed for React 17+
      "react/prop-types": "off",  // Disable if you're using TypeScript
      "react-native/no-unused-styles": "off",
      "sonarjs/no-nested-conditional":"off",
      "react-native/split-platform-components": "warn",
      "react-native/no-inline-styles": "off",
      "react-native/no-color-literals": "off",
      "react-native/no-single-element-style-arrays": "warn",
      "import/no-unresolved": "error",
      "import/order": [
        "error",
        {
          "groups": [["builtin", "external", "internal"]],
          "pathGroups": [
            {
              "pattern": "react",
              "group": "external",
              "position": "before"
            }
          ],
          "pathGroupsExcludedImportTypes": ["react"],
          "newlines-between": "always",
          "alphabetize": { "order": "asc", "caseInsensitive": true }
        }
      ],
      "prettier/prettier": [
        'warn',
        {
          bracketSpacing: true,
          printWidth: 140,
          singleQuote: true,
          trailingComma: 'none',
          tabWidth: 2,
          useTabs: false,
          endOfLine: 'auto',
          jsxSingleQuote: true
        }
      ]
    },
    settings: {
      react: {
        version: "detect"
      }
    }
  }
];
