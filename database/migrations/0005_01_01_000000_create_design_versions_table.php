<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('design_versions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('design_id')->constrained('designs')->onDelete('cascade');
            $table->unsignedInteger('version_number');
            $table->json('design_config');
            $table->string('schema_version')->default('1.0');
            $table->string('preview_path')->nullable();
            $table->text('change_description')->nullable();
            $table->foreignId('license_id')->nullable()->constrained('licenses')->onDelete('set null');
            $table->foreignId('published_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('published_at')->nullable();
            $table->timestamps();

            $table->index(['design_id', 'version_number']);
            $table->unique(['design_id', 'version_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('design_versions');
    }
};