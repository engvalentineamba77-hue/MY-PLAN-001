<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('partners', function (Blueprint $table) {
            $table->id();
            $table->string('company_name');
            $table->string('contact_name');
            $table->string('contact_email');
            $table->string('contact_phone')->nullable();
            $table->enum('type', ['anchor', 'strategic', 'media', 'technology', 'financial', 'community'])->default('anchor');
            $table->enum('status', ['prospect', 'contacted', 'negotiating', 'loi_sent', 'loi_signed', 'active', 'inactive'])->default('prospect');
            $table->text('description')->nullable();
            $table->decimal('deal_value', 15, 2)->nullable();
            $table->string('website')->nullable();
            $table->date('loi_sent_date')->nullable();
            $table->date('loi_signed_date')->nullable();
            $table->date('contract_start')->nullable();
            $table->date('contract_end')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('partners');
    }
};
