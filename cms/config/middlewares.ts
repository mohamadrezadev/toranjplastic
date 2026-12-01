type EnvReader = (key: string, defaultValue?: string) => string;

function collectAllowedOrigins(rawValues: string[]): string[] {
  const origins = new Set<string>();

  for (const raw of rawValues) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    try {
      const parsed = new URL(trimmed);
      origins.add(parsed.origin);
      if (parsed.hostname && parsed.hostname !== 'localhost' && !/^\d+\.\d+\.\d+\.\d+$/.test(parsed.hostname)) {
        origins.add(`${parsed.protocol}//*.${parsed.hostname}`);
      }
    } catch {
      // Ignore invalid URLs
    }
  }

  return Array.from(origins);
}

export default ({ env }: { env: EnvReader }) => {
  const s3Bucket = env('STRAPI_S3_BUCKET', '') || env('MEDIA_S3_BUCKET', '');
  const s3Region = env('STRAPI_S3_REGION', '') || env('MEDIA_S3_REGION', 'us-east-1');
  const s3Endpoint = env('STRAPI_S3_ENDPOINT', '') || env('MEDIA_S3_ENDPOINT', '');

  const extraMediaOrigins = collectAllowedOrigins([
    s3Endpoint,
    env('STRAPI_S3_PUBLIC_URL', ''),
    env('MEDIA_S3_PUBLIC_URL', ''),
    env('STRAPI_MEDIA_ORIGIN', ''),
    env('STRAPI_URL', ''),
    env('MEDIA_PUBLIC_ORIGIN', ''),
    ...(s3Bucket && !s3Endpoint
      ? [`https://${s3Bucket}.s3.${s3Region}.amazonaws.com`, `https://s3.${s3Region}.amazonaws.com`]
      : []),
  ]);

  const mediaDirectives = ["'self'", 'data:', 'blob:', 'market-assets.strapi.io', ...extraMediaOrigins];

  return [
    'strapi::logger',
    'strapi::errors',
    {
      name: 'strapi::security',
      config: {
        contentSecurityPolicy: {
          useDefaults: true,
          directives: {
            'connect-src': ["'self'", 'https:'],
            'img-src': mediaDirectives,
            'media-src': mediaDirectives,
            upgradeInsecureRequests: null,
          },
        },
      },
    },
    'strapi::cors',
    'strapi::poweredBy',
    'strapi::session',
    'strapi::query',
    'strapi::body',
    {
      name: 'strapi::favicon',
      config: {
        path: 'public/favicon.png',
      },
    },
    'strapi::public',
  ];
};
