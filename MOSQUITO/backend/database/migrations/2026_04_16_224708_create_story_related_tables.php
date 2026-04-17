<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Create story_engagement table if not exists
        if (!Schema::hasTable('story_engagements')) {
            Schema::create('story_engagements', function (Blueprint $table) {
                $table->id();
                $table->foreignId('story_id')->constrained()->cascadeOnDelete();
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->enum('type', ['like', 'comment', 'continue', 'listen', 'translate']);
                $table->text('content')->nullable();
                $table->timestamps();

                $table->unique(['story_id', 'user_id', 'type']);
            });
        }

        // Create story_translations table if not exists
        if (!Schema::hasTable('story_translations')) {
            Schema::create('story_translations', function (Blueprint $table) {
                $table->id();
                $table->foreignId('story_id')->constrained()->cascadeOnDelete();
                $table->string('language_code', 5);
                $table->text('translated_title');
                $table->text('translated_body');
                $table->text('translated_insight')->nullable();
                $table->boolean('is_ai_generated')->default(true);
                $table->timestamps();

                $table->unique(['story_id', 'language_code']);
            });
        }

        // Create story_audio table if not exists
        if (!Schema::hasTable('story_audio')) {
            Schema::create('story_audio', function (Blueprint $table) {
                $table->id();
                $table->foreignId('story_id')->constrained()->cascadeOnDelete();
                $table->string('language_code', 5);
                $table->string('audio_url');
                $table->string('voice')->nullable();
                $table->integer('duration_seconds')->nullable();
                $table->boolean('is_ai_generated')->default(true);
                $table->timestamps();

                $table->unique(['story_id', 'language_code']);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('story_audio');
        Schema::dropIfExists('story_translations');
        Schema::dropIfExists('story_engagements');
    }
};