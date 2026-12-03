<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('design_forks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('forked_design_id')->constrained('designs')->onDelete('cascade');
            $table->foreignId('source_design_id')->constrained('designs')->onDelete('cascade');
            $table->foreignId('source_version_id')->constrained('design_versions')->onDelete('cascade');
            $table->foreignId('direct_parent_design_id')->nullable()->constrained('designs')->onDelete('set null');
            $table->foreignId('original_design_id')->constrained('designs')->onDelete('cascade');
            $table->foreignId('original_creator_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade');
            $table->timestamps();

            $table->unique('forked_design_id');
            $table->index(['source_design_id']);
            $table->index(['original_design_id']);
            $table->index(['created_by']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('design_forks');
    }
};