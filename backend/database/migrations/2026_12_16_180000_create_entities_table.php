<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('entities', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->string('code', 32)->unique();
            $table->string('name')->index();
            $table->string('type', 100);
            $table->string('segment', 10)->index();
            $table->string('region', 100)->index();
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['name', 'type', 'segment', 'region'], 'entities_unique_identity');
            $table->index(['segment', 'name'], 'entities_segment_name_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('entities');
    }
};
