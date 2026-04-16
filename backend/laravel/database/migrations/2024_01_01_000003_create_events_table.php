<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description');
            $table->foreignId('venue_id')->constrained()->onDelete('cascade');
            $table->foreignId('organizer_id')->constrained('users')->onDelete('cascade');
            $table->dateTime('start_time');
            $table->dateTime('end_time');
            $table->enum('city', ['akwa_ibom', 'ibadan', 'lagos', 'port_harcourt']);
            $table->decimal('ticket_price', 10, 2)->nullable();
            $table->integer('max_attendees');
            $table->integer('current_attendees')->default(0);
            $table->enum('status', ['upcoming', 'ongoing', 'completed', 'cancelled'])->default('upcoming');
            $table->string('image_url')->nullable();
            $table->json('talent_ids')->nullable();
            $table->text('requirements')->nullable();
            $table->boolean('featured')->default(false);
            $table->decimal('revenue', 15, 2)->default(0);
            $table->decimal('costs', 15, 2)->default(0);
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('events');
    }
};
