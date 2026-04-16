<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('governance_items', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->enum('category', ['structure', 'policies', 'roles', 'compliance', 'education', 'community', 'charter', 'board', 'policy', 'audit', 'expansion'])->default('structure');
            $table->enum('status', ['draft', 'approved', 'implemented'])->default('draft');
            $table->integer('priority')->default(1); // 1=high, 2=medium, 3=low
            $table->date('target_date')->nullable();
            $table->date('completed_date')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('governance_items');
    }
};
