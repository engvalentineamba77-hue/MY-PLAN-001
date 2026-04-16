<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('sponsors', function (Blueprint $table) {
            $table->id();
            $table->string('company_name');
            $table->string('contact_email');
            $table->string('contact_phone')->nullable();
            $table->enum('sponsorship_level', ['platinum', 'gold', 'silver', 'bronze']);
            $table->string('logo_url')->nullable();
            $table->string('website')->nullable();
            $table->text('description')->nullable();
            $table->decimal('sponsorship_amount', 15, 2)->nullable();
            $table->boolean('active')->default(true);
            $table->date('contract_start')->nullable();
            $table->date('contract_end')->nullable();
            $table->json('benefits')->nullable();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('sponsors');
    }
};
