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
        Schema::create('activities', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('entity_id')
                ->nullable()
                ->constrained('entities')
                ->nullOnDelete();
            $table->foreignId('sales')
                ->constrained('users')
                ->cascadeOnDelete();
            $table->string('entity_name')->index();
            $table->string('entity_type', 100);
            $table->string('entity_region', 100);
            $table->string('segment', 10)->index();
            $table->date('visit_date')->index();
            $table->string('status', 20)->default('NOT_VISITED')->index();
            $table->timestamp('visited_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['segment', 'status', 'visit_date'], 'activities_filter_idx');
            $table->index(['sales', 'visit_date'], 'activities_sales_date_idx');
            $table->index(['segment', 'entity_name'], 'activities_fallback_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('activities');
    }
};
