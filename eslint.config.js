// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const nx = require('@nx/eslint-plugin');

module.exports = defineConfig([
  {
    plugins: {
      '@nx': nx,
    },
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: false,
          allow: [],
          depConstraints: [
            // Domain scope isolation (multi-game boundaries)
            {
              sourceTag: 'scope:shared',
              onlyDependOnLibsWithTags: ['scope:shared'],
            },
            {
              sourceTag: 'scope:rikkle',
              onlyDependOnLibsWithTags: ['scope:rikkle', 'scope:shared'],
            },
            {
              sourceTag: 'scope:winkdrop',
              onlyDependOnLibsWithTags: ['scope:winkdrop', 'scope:shared'],
            },
            // Architectural layer hierarchy
            {
              sourceTag: 'type:app',
              onlyDependOnLibsWithTags: [
                'type:ui',
                'type:graphics',
                'type:state',
                'type:audio',
                'type:engine',
                'type:util',
              ],
            },
            {
              sourceTag: 'type:e2e',
              onlyDependOnLibsWithTags: [],
            },
            {
              sourceTag: 'type:ui',
              onlyDependOnLibsWithTags: [
                'type:ui',
                'type:graphics',
                'type:state',
                'type:audio',
                'type:engine',
                'type:util',
              ],
            },
            {
              sourceTag: 'type:graphics',
              onlyDependOnLibsWithTags: ['type:state', 'type:audio', 'type:engine', 'type:util'],
            },
            {
              sourceTag: 'type:state',
              onlyDependOnLibsWithTags: ['type:engine', 'type:util'],
            },
            {
              sourceTag: 'type:audio',
              onlyDependOnLibsWithTags: ['type:engine', 'type:util'],
            },
            {
              sourceTag: 'type:engine',
              onlyDependOnLibsWithTags: ['type:util'],
            },
            {
              sourceTag: 'type:util',
              onlyDependOnLibsWithTags: ['type:util'],
            },
          ],
        },
      ],
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'wgl',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'wgl',
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    files: ['libs/shared-ui/**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'wg',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'wg',
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    files: ['apps/winkdrop/**/*.ts'],
    rules: {
      // Temporary until Winkdrop migrates from zone.js / Eager change detection to zoneless / Signals
      '@angular-eslint/prefer-on-push-component-change-detection': 'off',
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'wd',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'wd',
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {},
  },
]);
