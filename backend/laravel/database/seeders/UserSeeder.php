<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run()
    {
        User::firstOrCreate(
            ['email' => 'valentine@valionstrategy.com'],
            [
                'name'     => 'Valentine Amba',
                'password' => Hash::make('password'),
                'role'     => 'admin',
                'active'   => true,
                'verified' => true,
            ]
        );

        User::firstOrCreate(
            ['email' => 'test@example.com'],
            [
                'name'     => 'Test User',
                'password' => Hash::make('password'),
                'role'     => 'user',
                'active'   => true,
                'verified' => false,
            ]
        );
    }
}
