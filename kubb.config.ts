import { pluginAxios } from '@kubb/plugin-axios';
import { pluginTs } from '@kubb/plugin-ts';
import { defineConfig } from 'kubb/config';

/*
 * Generates the backend's API client from its OpenAPI schema, as inlay-frontend does.
 * Run `yarn generate:api` (scripts/generate-api.sh), which downloads the schema first.
 * The schema path can be overridden with KUBB_INPUT.
 *
 * Output: src/shared/api/generated/ (types/ and clients/). Don't edit it by hand: it is wiped and
 * rewritten on every run. The generated calls send through the app's own axios instance
 * (src/shared/api/client.ts), so they get its environment base URL.
 */
const input = process.env.KUBB_INPUT ?? './api_schema.yaml';

export default defineConfig({
  input,
  output: {
    path: './src/shared/api/generated',
    clean: true,
    format: false,
    lint: false,
  },
  plugins: [
    pluginTs({ output: { path: 'types' } }),
    pluginAxios({
      output: { path: 'clients' },
      // No baseURL here: src/shared/api/client.ts points the generated client at apiClient,
      // which already holds the base URL for the selected environment.
      returnType: 'data',
    }),
  ],
});
