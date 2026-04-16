<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('venue_sites', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('address');
            $table->enum('city', ['akwa_ibom', 'ibadan', 'lagos', 'port_harcourt'])->default('akwa_ibom');
            $table->enum('status', ['identified', 'visited', 'shortlisted', 'negotiating', 'acquired', 'rejected'])->default('identified');
            $table->decimal('estimated_cost', 15, 2)->nullable();
            $table->decimal('asking_price', 15, 2)->nullable();
            $table->integer('capacity')->nullable();
            $table->text('description')->nullable();
            $table->text('pros')->nullable();
            $table->text('cons')->nullable();
            $table->integer('score')->nullable(); // 1-10 suitability score
            $table->date('visit_date')->nullable();
            $table->string('contact_name')->nullable();
            $table->string('contact_phone')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('venue_sites');
    }
};
