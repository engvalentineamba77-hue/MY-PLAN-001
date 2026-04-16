<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('financing_lois', function (Blueprint $table) {
            $table->id();
            $table->string('institution_name');
            $table->string('contact_name')->nullable();
            $table->string('contact_email')->nullable();
            $table->string('contact_phone')->nullable();
            $table->enum('type', ['bank_loan', 'investor', 'grant', 'crowdfunding', 'personal', 'other'])->default('bank_loan');
            $table->enum('status', ['prospect', 'contacted', 'application_submitted', 'pre_approved', 'approved', 'rejected', 'withdrawn'])->default('prospect');
            $table->decimal('amount_requested', 15, 2)->nullable();
            $table->decimal('amount_approved', 15, 2)->nullable();
            $table->decimal('interest_rate', 5, 2)->nullable();
            $table->integer('term_months')->nullable();
            $table->date('application_date')->nullable();
            $table->date('decision_date')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('financing_lois');
    }
};
