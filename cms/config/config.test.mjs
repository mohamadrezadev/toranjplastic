import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import serverConfig from './server.ts';
import adminConfig from './admin.ts';
import databaseConfig from './database.ts';
import pluginsConfig from './plugins.ts';
import middlewaresConfig from './middlewares.ts';

// Mock Strapi env helper
function createMockEnv(envMap = {}) {
  const envFn = (key, defaultVal) => {
    if (key in envMap) return envMap[key];
    return defaultVal;
  };
  envFn.int = (key, defaultVal) => {
    if (key in envMap) return Number(envMap[key]);
    return defaultVal;
  };
  envFn.bool = (key, defaultVal) => {
    if (key in envMap) return String(envMap[key]) === 'true';
    return defaultVal;
  };
  envFn.array = (key, defaultVal) => {
    if (key in envMap) {
      const val = envMap[key];
      return Array.isArray(val) ? val : String(val).split(',').map((s) => s.trim());
    }
    return defaultVal;
  };
  return envFn;
}

describe('Strapi Config Security Guards', () => {
  const originalNodeEnv = process.env.NODE_ENV;

  it('allows default values in development mode', () => {
    process.env.NODE_ENV = 'development';

    const env = createMockEnv({});
    const server = serverConfig({ env });
    assert.deepStrictEqual(server.app.keys, ['key1', 'key2']);

    const admin = adminConfig({ env });
    assert.strictEqual(admin.auth.secret, 'admin_jwt_secret_dev');
    assert.strictEqual(admin.apiToken.salt, 'api_token_salt_dev');
    assert.strictEqual(admin.transfer.token.salt, 'transfer_token_salt_dev');

    const db = databaseConfig({ env });
    assert.strictEqual(db.connection.connection.password, 'change-me-locally');

    const plugins = pluginsConfig({ env });
    assert.strictEqual(plugins['users-permissions'].config.jwtSecret, 'jwt_secret_dev');
  });

  it('throws in production if STRAPI_APP_KEYS is missing or default', () => {
    process.env.NODE_ENV = 'production';

    // Missing
    assert.throws(
      () => serverConfig({ env: createMockEnv({}) }),
      /\[Security Error\] In production, STRAPI_APP_KEYS/
    );

    // Default 'key1'
    assert.throws(
      () => serverConfig({ env: createMockEnv({ STRAPI_APP_KEYS: ['key1', 'key2'] }) }),
      /\[Security Error\] In production, STRAPI_APP_KEYS/
    );
  });

  it('throws in production if admin secrets are missing or default', () => {
    process.env.NODE_ENV = 'production';

    // Missing admin secrets
    assert.throws(
      () => adminConfig({ env: createMockEnv({}) }),
      /\[Security Error\] In production, STRAPI_ADMIN_JWT_SECRET/
    );

    // Default admin secret
    assert.throws(
      () => adminConfig({ env: createMockEnv({ STRAPI_ADMIN_JWT_SECRET: 'admin_jwt_secret_dev' }) }),
      /\[Security Error\] In production, STRAPI_ADMIN_JWT_SECRET/
    );

    // Default salt
    assert.throws(
      () =>
        adminConfig({
          env: createMockEnv({
            STRAPI_ADMIN_JWT_SECRET: 'super-secure-admin-secret-at-least-32-chars',
            STRAPI_API_TOKEN_SALT: 'api_token_salt_dev',
          }),
        }),
      /\[Security Error\] In production, STRAPI_API_TOKEN_SALT/
    );
  });

  it('throws in production if database password is missing or default', () => {
    process.env.NODE_ENV = 'production';

    // Missing password
    assert.throws(
      () => databaseConfig({ env: createMockEnv({}) }),
      /\[Security Error\] In production, STRAPI_DATABASE_PASSWORD/
    );

    // Default password
    assert.throws(
      () => databaseConfig({ env: createMockEnv({ STRAPI_DATABASE_PASSWORD: 'change-me-locally' }) }),
      /\[Security Error\] In production, STRAPI_DATABASE_PASSWORD/
    );
  });

  it('throws in production if the users-permissions JWT secret is missing', () => {
    process.env.NODE_ENV = 'production';

    assert.throws(
      () => pluginsConfig({ env: createMockEnv({}) }),
      /\[Security Error\] In production, STRAPI_JWT_SECRET/
    );
  });

  it('boots cleanly in production when all secrets are securely provided', () => {
    process.env.NODE_ENV = 'production';

    const env = createMockEnv({
      STRAPI_APP_KEYS: 'custom-secret-key-1,custom-secret-key-2',
      STRAPI_ADMIN_JWT_SECRET: 'custom-prod-admin-jwt-secret-xyz',
      STRAPI_API_TOKEN_SALT: 'custom-prod-api-token-salt-xyz',
      STRAPI_TRANSFER_TOKEN_SALT: 'custom-prod-transfer-salt-xyz',
      STRAPI_JWT_SECRET: 'custom-prod-users-permissions-jwt-secret-xyz',
      STRAPI_DATABASE_PASSWORD: 'strong-production-db-password-1234',
    });

    const server = serverConfig({ env });
    assert.strictEqual(server.app.keys.length, 2);
    assert.strictEqual(server.app.keys[0], 'custom-secret-key-1');

    const admin = adminConfig({ env });
    assert.strictEqual(admin.auth.secret, 'custom-prod-admin-jwt-secret-xyz');
    assert.strictEqual(admin.apiToken.salt, 'custom-prod-api-token-salt-xyz');

    const db = databaseConfig({ env });
    assert.strictEqual(db.connection.connection.password, 'strong-production-db-password-1234');

    const plugins = pluginsConfig({ env });
    assert.strictEqual(
      plugins['users-permissions'].config.jwtSecret,
      'custom-prod-users-permissions-jwt-secret-xyz'
    );
    assert.strictEqual(plugins.upload.config.provider, 'local');
  });

  it('auto-enables aws-s3 upload provider when shared MEDIA_S3_* credentials are provided', () => {
    process.env.NODE_ENV = 'production';
    const env = createMockEnv({
      STRAPI_JWT_SECRET: 'custom-prod-users-permissions-jwt-secret-xyz',
      MEDIA_S3_BUCKET: 'toranj-media',
      MEDIA_S3_ACCESS_KEY_ID: 'shared-access-key',
      MEDIA_S3_SECRET_ACCESS_KEY: 'shared-secret-key',
      MEDIA_S3_ENDPOINT: 'https://storage.iran.liara.space',
      MEDIA_S3_REGION: 'us-east-1',
    });

    const plugins = pluginsConfig({ env });
    assert.strictEqual(plugins.upload.config.provider, '@strapi/provider-upload-aws-s3');
    assert.strictEqual(plugins.upload.config.providerOptions.rootPath, 'cms');
    assert.strictEqual(plugins.upload.config.providerOptions.s3Options.params.Bucket, 'toranj-media');
    assert.strictEqual(plugins.upload.config.providerOptions.s3Options.endpoint, 'https://storage.iran.liara.space');
  });

  it('configures favicon path and allows S3 origins in security CSP img-src/media-src', () => {
    const env = createMockEnv({
      MEDIA_S3_ENDPOINT: 'https://storage.iran.liara.space',
      STRAPI_URL: 'https://cms.toranjplastic.ir',
    });

    const middlewares = middlewaresConfig({ env });
    const security = middlewares.find((m) => typeof m === 'object' && m.name === 'strapi::security');
    const favicon = middlewares.find((m) => typeof m === 'object' && m.name === 'strapi::favicon');

    assert.ok(security, 'strapi::security middleware config should be present');
    assert.ok(favicon, 'strapi::favicon middleware config should be present');
    assert.strictEqual(favicon.config.path, 'public/favicon.png');

    const imgSrc = security.config.contentSecurityPolicy.directives['img-src'];
    assert.ok(imgSrc.includes("'self'"));
    assert.ok(imgSrc.includes('https://storage.iran.liara.space'));
    assert.ok(imgSrc.includes('https://*.storage.iran.liara.space'));
    assert.ok(imgSrc.includes('https://cms.toranjplastic.ir'));
  });

  it('sets providerOptions.baseUrl and CSP img-src when STRAPI_S3_PUBLIC_URL or STRAPI_MEDIA_ORIGIN is provided', () => {
    process.env.NODE_ENV = 'production';
    const env = createMockEnv({
      STRAPI_JWT_SECRET: 'custom-prod-users-permissions-jwt-secret-xyz',
      STRAPI_S3_BUCKET: 'toranj-cms',
      STRAPI_S3_ACCESS_KEY_ID: 'key',
      STRAPI_S3_SECRET_ACCESS_KEY: 'secret',
      STRAPI_S3_ENDPOINT: 'http://toranj-s3-udx-service:9000',
      STRAPI_S3_PUBLIC_URL: 'https://storage.toranjplastic.ir/toranj-cms/',
    });

    const plugins = pluginsConfig({ env });
    assert.strictEqual(
      plugins.upload.config.providerOptions.baseUrl,
      'https://storage.toranjplastic.ir/toranj-cms'
    );

    const middlewares = middlewaresConfig({ env });
    const security = middlewares.find((m) => typeof m === 'object' && m.name === 'strapi::security');
    const imgSrc = security.config.contentSecurityPolicy.directives['img-src'];
    assert.ok(imgSrc.includes('https://storage.toranjplastic.ir'));
  });

  // Restore
  process.env.NODE_ENV = originalNodeEnv;
});
