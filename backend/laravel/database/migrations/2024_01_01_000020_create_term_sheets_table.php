<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('term_sheets', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->foreignId('venue_site_id')->nullable()->constrained('venue_sites')->onDelete('set null');
            $table->enum('type', ['purchase', 'lease', 'lease_to_own', 'joint_venture'])->default('purchase');
            $table->enum('status', ['draft', 'sent', 'under_review', 'negotiating', 'signed', 'rejected', 'expired'])->default('draft');
            $table->decimal('deal_value', 15, 2)->nullable();
            $table->decimal('deposit_amount', 15, 2)->nullable();
            $table->string('counterparty_name')->nullable();
            $table->string('counterparty_email')->nullable();
            $table->string('counterparty_phone')->nullable();
            $table->date('sent_date')->nullable();
            $table->date('signed_date')->nullable();
            $table->date('expiry_date')->nullable();
            $table->text('key_terms')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('term_sheets');
    }
};
