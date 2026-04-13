import { S3Client } from '@aws-sdk/client-s3';

const hasAwsCredentials = Boolean(
  process.env.AWS_REGION &&
    process.env.AWS_ACCESS_KEY_ID &&
    process.env.AWS_SECRET_ACCESS_KEY
);

if (!hasAwsCredentials && process.env.NODE_ENV === 'production') {
  console.error('AWS credentials not configured:', {
    AWS_REGION: process.env.AWS_REGION ? 'set' : 'missing',
    AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID ? 'set' : 'missing',
    AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY
      ? 'set'
      : 'missing',
  });
  throw new Error(
    'AWS credentials are required. Please set AWS_REGION, AWS_ACCESS_KEY_ID, and AWS_SECRET_ACCESS_KEY environment variables.'
  );
}

if (!hasAwsCredentials) {
  console.warn(
    'AWS S3 not configured: presigned upload is disabled until AWS_REGION, AWS_ACCESS_KEY_ID, and AWS_SECRET_ACCESS_KEY are set.'
  );
}

export const s3Client: S3Client | null = hasAwsCredentials
  ? new S3Client({
      region: process.env.AWS_REGION!,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
    })
  : null;

export const S3_CONFIG = {
  BUCKET_NAME: process.env.BUCKET_NAME,
  REGION: process.env.AWS_REGION,
  FOLDER_PREFIX: 'user-content',
  PRESIGNED_URL_EXPIRY: 3600, // 1 hour in seconds
} as const;
