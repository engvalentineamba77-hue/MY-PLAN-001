<?php

namespace App\Services;

use Aws\S3\S3Client;
use Aws\Exception\AwsException;
use Illuminate\Support\Facades\Log;

class AwsService
{
    /**
     * @var S3Client
     */
    protected $s3Client;

    /**
     * AwsService constructor.
     */
    public function __construct()
    {
        $this->s3Client = new S3Client([
            'version' => 'latest',
            'region'  => env('AWS_DEFAULT_REGION', 'us-east-1'),
            'credentials' => [
                'key'    => env('AWS_ACCESS_KEY_ID'),
                'secret' => env('AWS_SECRET_ACCESS_KEY'),
            ],
        ]);
    }

    /**
     * Upload a file to S3 bucket
     * 
     * @param string $bucket
     * @param string $key
     * @param string $filePath
     * @param string $acl
     * @return array|false
     */
    public function uploadFile(string $bucket, string $key, string $filePath, string $acl = 'private')
    {
        try {
            $result = $this->s3Client->putObject([
                'Bucket'     => $bucket,
                'Key'        => $key,
                'SourceFile' => $filePath,
                'ACL'        => $acl,
            ]);

            return [
                'url'       => $result['ObjectURL'],
                'etag'      => $result['ETag'],
                'key'       => $key,
                'bucket'    => $bucket
            ];
        } catch (AwsException $e) {
            Log::error('AWS S3 Upload Error: ' . $e->getMessage(), [
                'bucket' => $bucket,
                'key' => $key,
                'error' => $e->getAwsErrorMessage()
            ]);
            return false;
        }
    }

    /**
     * Get pre-signed URL for an object
     * 
     * @param string $bucket
     * @param string $key
     * @param int $expiresInMinutes
     * @return string|false
     */
    public function getPresignedUrl(string $bucket, string $key, int $expiresInMinutes = 60)
    {
        try {
            $cmd = $this->s3Client->getCommand('GetObject', [
                'Bucket' => $bucket,
                'Key'    => $key
            ]);

            $request = $this->s3Client->createPresignedRequest($cmd, "+{$expiresInMinutes} minutes");
            return (string)$request->getUri();
        } catch (AwsException $e) {
            Log::error('AWS S3 Presigned URL Error: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Delete an object from S3
     * 
     * @param string $bucket
     * @param string $key
     * @return bool
     */
    public function deleteFile(string $bucket, string $key): bool
    {
        try {
            $this->s3Client->deleteObject([
                'Bucket' => $bucket,
                'Key'    => $key
            ]);
            return true;
        } catch (AwsException $e) {
            Log::error('AWS S3 Delete Error: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Check if an object exists in S3
     * 
     * @param string $bucket
     * @param string $key
     * @return bool
     */
    public function fileExists(string $bucket, string $key): bool
    {
        return $this->s3Client->doesObjectExist($bucket, $key);
    }

    /**
     * Get S3 Client instance for advanced usage
     * 
     * @return S3Client
     */
    public function getClient(): S3Client
    {
        return $this->s3Client;
    }
}