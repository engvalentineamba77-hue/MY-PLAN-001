<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('talents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('stage_name');
            $table->enum('category', ['music', 'comedy', 'theater', 'dance', 'spoken_word', 'other']);
            $table->text('bio');
            $table->string('phone')->nullable();
            $table->json('social_links')->nullable();
            $table->decimal('booking_rate', 10, 2)->nullable();
            $table->json('availability')->nullable();
            $table->boolean('verified')->default(false);
            $table->string('youtube_url')->nullable();
            $table->string('instagram_url')->nullable();
            $table->string('twitter_url')->nullable();
            $table->integer('followers_count')->default(0);
            $table->decimal('rating', 3, 2)->default(0);
            $table->integer('events_count')->default(0);
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('talents');
    }
};
