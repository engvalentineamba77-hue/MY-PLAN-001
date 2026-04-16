<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('venues', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('address');
            $table->enum('city', ['akwa_ibom', 'ibadan', 'lagos', 'port_harcourt']);
            $table->integer('capacity');
            $table->json('facilities')->nullable();
            $table->string('contact_info')->nullable();
            $table->decimal('rental_rate_per_hour', 10, 2)->nullable();
            $table->json('amenities')->nullable();
            $table->boolean('active')->default(true);
            $table->text('description')->nullable();
            $table->string('image_url')->nullable();
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('venues');
    }
};
