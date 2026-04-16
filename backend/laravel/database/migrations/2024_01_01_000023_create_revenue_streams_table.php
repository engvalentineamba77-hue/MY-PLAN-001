<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('revenue_streams', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->enum('source', ['ticketing', 'fbb', 'venue-rental', 'merchandise', 'sponsorship', 'other']);
            $table->decimal('monthly_projection', 15, 2)->default(0);
            $table->decimal('annual_projection', 15, 2)->default(0);
            $table->enum('status', ['inactive', 'active', 'revenue_generating'])->default('inactive');
            $table->text('description')->nullable();
            $table->string('owner')->nullable();
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('revenue_streams');
    }
};