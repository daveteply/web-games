declare const __APP_VERSION__: string | undefined;

/**
 * Build-time application version injected via `@angular/build:application` `define`
 * (see `tools/set-version.js`). Defaults to `'dev'` in unit tests and unversioned runs.
 */
export const APP_VERSION: string = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';
