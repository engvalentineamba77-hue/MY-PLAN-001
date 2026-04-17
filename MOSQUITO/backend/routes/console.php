<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;
use App\Services\StoryGeneratorService;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// MOSQUITO DAILY STORY ENGINE
Schedule::call(function () {
    $service = app(StoryGeneratorService::class);
    $story = $service->generateMorningStory();
    
    if ($story) {
        $service->setAsDailyWhisper($story);
    }
})->dailyAt('09:00')->name('generate-morning-story');

Schedule::call(function () {
    $service = app(StoryGeneratorService::class);
    $service->generateNightStory();
})->dailyAt('21:00')->name('generate-night-story');
