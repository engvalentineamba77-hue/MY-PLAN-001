<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\User;

class TalentSeeder extends Seeder
{
    public function run(): void
    {
        DB::statement('PRAGMA foreign_keys = OFF');
        DB::table('talents')->delete();
        DB::statement('PRAGMA foreign_keys = ON');

        $admin = User::where('email', 'valentine@valionstrategy.com')->first();
        if (!$admin) return;

        $talents = [
            [
                'stage_name'     => 'DJ Roar',
                'category'       => 'music',
                'bio'            => 'High-energy DJ and music producer with 8 years of experience spinning Afrobeats, Amapiano, and Afro-fusion. Known for electrifying crowd performances across South-South Nigeria.',
                'phone'          => '+234-803-111-2233',
                'booking_rate'   => 150000.00,
                'verified'       => true,
                'followers_count'=> 12400,
                'rating'         => 4.80,
                'events_count'   => 47,
                'youtube_url'    => null,
                'instagram_url'  => 'https://instagram.com/djroar',
                'twitter_url'    => 'https://twitter.com/djroar',
                'availability'   => json_encode(['friday', 'saturday', 'sunday']),
                'social_links'   => json_encode(['instagram' => 'https://instagram.com/djroar']),
            ],
            [
                'stage_name'     => 'Laughter King',
                'category'       => 'comedy',
                'bio'            => 'Stand-up comedian and MC with a sharp wit and relatable storytelling style. Has headlined comedy nights in Ibadan, Lagos, and Abuja. Specialises in corporate events and youth shows.',
                'phone'          => '+234-807-444-5566',
                'booking_rate'   => 80000.00,
                'verified'       => true,
                'followers_count'=> 8900,
                'rating'         => 4.60,
                'events_count'   => 31,
                'youtube_url'    => null,
                'instagram_url'  => 'https://instagram.com/laughterking',
                'twitter_url'    => null,
                'availability'   => json_encode(['thursday', 'friday', 'saturday']),
                'social_links'   => json_encode(['instagram' => 'https://instagram.com/laughterking']),
            ],
            [
                'stage_name'     => 'Afro Moves',
                'category'       => 'dance',
                'bio'            => 'Contemporary African dance troupe blending traditional Yoruba and Efik dance forms with modern choreography. Available for cultural events, weddings, and corporate shows.',
                'phone'          => '+234-809-777-8899',
                'booking_rate'   => 120000.00,
                'verified'       => true,
                'followers_count'=> 5600,
                'rating'         => 4.90,
                'events_count'   => 22,
                'youtube_url'    => 'https://youtube.com/@afromoves',
                'instagram_url'  => 'https://instagram.com/afromoves',
                'twitter_url'    => null,
                'availability'   => json_encode(['saturday', 'sunday']),
                'social_links'   => json_encode(['youtube' => 'https://youtube.com/@afromoves']),
            ],
            [
                'stage_name'     => 'Spoken Fire',
                'category'       => 'spoken_word',
                'bio'            => 'Spoken word artist and poet whose performances explore identity, resilience, and the African experience. Has performed at TEDx events and literary festivals across Nigeria.',
                'phone'          => '+234-802-333-4455',
                'booking_rate'   => 60000.00,
                'verified'       => false,
                'followers_count'=> 3200,
                'rating'         => 4.40,
                'events_count'   => 15,
                'youtube_url'    => null,
                'instagram_url'  => null,
                'twitter_url'    => 'https://twitter.com/spokenfire',
                'availability'   => json_encode(['friday', 'saturday']),
                'social_links'   => json_encode(['twitter' => 'https://twitter.com/spokenfire']),
            ],
            [
                'stage_name'     => 'Stage Craft NG',
                'category'       => 'theater',
                'bio'            => 'Theatre company producing original Nigerian plays and adaptations. Brings professional stage productions to community venues and corporate events.',
                'phone'          => '+234-805-222-3344',
                'booking_rate'   => 200000.00,
                'verified'       => true,
                'followers_count'=> 2100,
                'rating'         => 4.70,
                'events_count'   => 9,
                'youtube_url'    => 'https://youtube.com/@stagecraftng',
                'instagram_url'  => null,
                'twitter_url'    => null,
                'availability'   => json_encode(['friday', 'saturday', 'sunday']),
                'social_links'   => json_encode(['youtube' => 'https://youtube.com/@stagecraftng']),
            ],
        ];

        foreach ($talents as $data) {
            DB::table('talents')->insert(array_merge($data, [
                'user_id'    => $admin->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]));
        }
    }
}
