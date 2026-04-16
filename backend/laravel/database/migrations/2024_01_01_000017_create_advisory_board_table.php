<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('advisory_board', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('title');
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->enum('expertise', ['business', 'legal', 'finance', 'technology', 'entertainment', 'marketing', 'operations', 'community'])->default('business');
            $table->enum('status', ['invited', 'confirmed', 'active', 'inactive'])->default('invited');
            $table->text('bio')->nullable();
            $table->string('linkedin_url')->nullable();
            $table->date('joined_date')->nullable();
            $table->text('contributions')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('advisory_board');
    }
};
