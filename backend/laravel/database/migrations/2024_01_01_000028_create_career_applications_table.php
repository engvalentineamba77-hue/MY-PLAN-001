<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('career_applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('company');
            $table->string('position');                          // e.g. Oiler, Ordinary Seaman
            $table->enum('type', ['marine', 'tech', 'trading', 'other'])->default('marine');
            $table->enum('status', ['draft', 'applied', 'interview', 'offer', 'rejected', 'withdrawn', 'accepted'])->default('draft');
            $table->date('applied_date')->nullable();
            $table->date('follow_up_date')->nullable();
            $table->date('interview_date')->nullable();
            $table->decimal('salary_offered', 15, 2)->nullable();
            $table->string('currency', 10)->default('USD');
            $table->string('location')->nullable();
            $table->string('contact_name')->nullable();
            $table->string('contact_email')->nullable();
            $table->string('source')->nullable();                // e.g. LinkedIn, Crewing Agency
            $table->text('notes')->nullable();
            $table->string('cv_version')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('career_applications');
    }
};
