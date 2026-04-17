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
        Schema::table('stories', function (Blueprint $table) {
            if (!Schema::hasColumn('stories', 'insight')) {
                $table->text('insight')->nullable()->after('body');
            }
            if (!Schema::hasColumn('stories', 'category')) {
                $table->enum('category', ['wisdom', 'warning', 'survival', 'love', 'mystery'])->default('mystery')->after('language');
            }
            if (!Schema::hasColumn('stories', 'is_ai_generated')) {
                $table->boolean('is_ai_generated')->default(true)->after('category');
            }
            if (!Schema::hasColumn('stories', 'parent_story_id')) {
                $table->foreignId('parent_story_id')->nullable()->constrained('stories')->nullOnDelete()->after('user_id');
            }
            if (!Schema::hasColumn('stories', 'is_daily_whisper')) {
                $table->boolean('is_daily_whisper')->default(false)->after('is_ai_generated');
            }
            if (!Schema::hasColumn('stories', 'published_at')) {
                $table->timestamp('published_at')->nullable()->after('is_daily_whisper');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stories', function (Blueprint $table) {
            $table->dropColumn([
                'insight',
                'category',
                'is_ai_generated',
                'parent_story_id',
                'is_daily_whisper',
                'published_at'
            ]);
        });
    }
};