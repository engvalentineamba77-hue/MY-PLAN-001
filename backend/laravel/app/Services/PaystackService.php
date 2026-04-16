<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class PaystackService
{
    private string $secretKey;
    private string $baseUrl;

    public function __construct()
    {
        $this->secretKey = config('services.paystack.secret_key', env('PAYSTACK_SECRET_KEY', ''));
        $this->baseUrl = config('services.paystack.payment_url', env('PAYSTACK_PAYMENT_URL', 'https://api.paystack.co'));

        if (empty($this->secretKey)) {
            throw new \RuntimeException('Paystack secret key is not configured. Set PAYSTACK_SECRET_KEY in your environment.');
        }
    }

    /**
     * Initialize a Paystack transaction.
     * Returns the authorization_url to redirect the user to, plus the reference.
     */
    public function initializeTransaction(
        string $email,
        int    $amountKobo,   // amount in kobo (NGN × 100)
        string $reference,
        array  $metadata = []
    ): array {
        $response = Http::withToken($this->secretKey)
            ->post("{$this->baseUrl}/transaction/initialize", [
                'email'     => $email,
                'amount'    => $amountKobo,
                'reference' => $reference,
                'currency'  => 'NGN',
                'metadata'  => $metadata,
                'callback_url' => rtrim(config('app.url'), '/') . '/api/v1/payments/callback',
            ]);

        if (!$response->successful()) {
            throw new \RuntimeException('Paystack initialization failed: ' . $response->body());
        }

        $data = $response->json('data');
        return [
            'authorization_url' => $data['authorization_url'],
            'access_code'       => $data['access_code'],
            'reference'         => $data['reference'],
        ];
    }

    /**
     * Verify a transaction by reference.
     */
    public function verifyTransaction(string $reference): array
    {
        $response = Http::withToken($this->secretKey)
            ->get("{$this->baseUrl}/transaction/verify/{$reference}");

        if (!$response->successful()) {
            throw new \RuntimeException('Paystack verification failed: ' . $response->body());
        }

        return $response->json('data');
    }

    /**
     * Generate a unique payment reference.
     */
    public static function generateReference(string $prefix = 'VALION'): string
    {
        return $prefix . '_' . strtoupper(Str::random(12)) . '_' . time();
    }

    /**
     * Convert NGN to kobo (Paystack uses kobo).
     */
    public static function toKobo(float $naira): int
    {
        return (int) round($naira * 100);
    }
}
