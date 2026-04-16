<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->morphs('reviewable'); // polymorphic: can review events, talents, venues
            $table->integer('rating'); // 1-5 stars
            $table->text('comment')->nullable();
            $table->boolean('verified')->default(false); // whether the reviewer actually attended/experienced
            $table->boolean('approved')->default(true); // whether review is approved for public display
            $table->timestamps();
            
            $table->index(['user_id', 'reviewable_type', 'reviewable_id']);
            $table->index(['reviewable_type', 'reviewable_id', 'approved']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('reviews');
    }
};
