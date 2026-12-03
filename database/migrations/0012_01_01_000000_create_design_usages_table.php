<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('design_usages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('design_id')->constrained('designs')->onDelete('cascade');
            $table->foreignId('published_version_id')->nullable()->constrained('design_versions')->onDelete('set null');
            $table->string('session_id')->index(); // Safe reference for deduplication
            $table->timestamp('completed_at');
            $table->timestamps();

            $table->index(['design_id', 'completed_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('design_usages');
    }
};