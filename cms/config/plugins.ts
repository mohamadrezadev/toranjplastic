type EnvReader = (key: string, defaultValue?: string) => string;

export default ({ env }: { env: EnvReader }) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const jwtSecret = env('STRAPI_JWT_SECRET', isProduction ? '' : 'jwt_secret_dev');

  if (isProduction && (!jwtSecret || jwtSecret === 'jwt_secret_dev')) {
    throw new Error('[Security Error] In production, STRAPI_JWT_SECRET must be explicitly set.');
  }

  const s3Bucket = env('STRAPI_S3_BUCKET', '') || env('MEDIA_S3_BUCKET', '');
  const s3AccessKeyId = env('STRAPI_S3_ACCESS_KEY_ID', '') || env('MEDIA_S3_ACCESS_KEY_ID', '');
  const s3SecretAccessKey = env('STRAPI_S3_SECRET_ACCESS_KEY', '') || env('MEDIA_S3_SECRET_ACCESS_KEY', '');
  const s3Region = env('STRAPI_S3_REGION', '') || env('MEDIA_S3_REGION', 'us-east-1');
  const s3Endpoint = env('STRAPI_S3_ENDPOINT', '') || env('MEDIA_S3_ENDPOINT', '');
  const s3ForcePathStyle = (env('STRAPI_S3_FORCE_PATH_STYLE', '') || env('MEDIA_S3_FORCE_PATH_STYLE', 'true')) === 'true';
  const s3RootPath = env('STRAPI_S3_KEY_PREFIX', 'cms').replace(/^\/+|\/+$/g, '');
  const s3BaseUrl = (
    env('STRAPI_S3_PUBLIC_URL', '') ||
    env('STRAPI_MEDIA_ORIGIN', '') ||
    env('MEDIA_S3_PUBLIC_URL', '')
  )
    .trim()
    .replace(/\/+$/, '');

  const explicitProvider = env('STRAPI_UPLOAD_PROVIDER', '');
  const hasS3Credentials = Boolean(s3Bucket && s3AccessKeyId && s3SecretAccessKey);
  const uploadProvider = explicitProvider || (hasS3Credentials ? 'aws-s3' : 'local');
  const uploadConfig =
    uploadProvider === 'aws-s3'
      ? {
          provider: '@strapi/provider-upload-aws-s3',
          providerOptions: {
            ...(s3BaseUrl ? { baseUrl: s3BaseUrl } : {}),
            ...(s3RootPath ? { rootPath: s3RootPath } : {}),
            s3Options: {
              credentials: {
                accessKeyId: s3AccessKeyId,
                secretAccessKey: s3SecretAccessKey,
              },
              region: s3Region,
              endpoint: s3Endpoint || undefined,
              forcePathStyle: s3ForcePathStyle,
              params: {
                Bucket: s3Bucket,
              },
            },
          },
          sizeLimit: 10 * 1024 * 1024,
        }
      : {
          provider: 'local',
          sizeLimit: 10 * 1024 * 1024,
        };

  return {
    'users-permissions': {
      config: {
        jwtSecret,
      },
    },
    upload: {
      config: uploadConfig,
    },
  };
};
