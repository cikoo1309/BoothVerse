<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('designs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('parent_design_id')->nullable()->constrained('designs')->onDelete('set null');
            $table->foreignId('source_design_id')->nullable()->constrained('designs')->onDelete('set null');
            $table->unsignedBigInteger('source_version_id')->nullable();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->json('working_config');
            $table->string('schema_version')->default('1.0');
            $table->string('preview_path')->nullable();
            $table->enum('visibility', ['draft', 'published', 'hidden', 'archived'])->default('draft');
            $table->foreignId('license_id')->nullable()->constrained('licenses')->onDelete('set null');
            $table->unsignedBigInteger('latest_published_version_id')->nullable();
            $table->unsignedBigInteger('usage_count')->default(0);
            $table->unsignedBigInteger('fork_count')->default(0);
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['user_id', 'visibility']);
            $table->index(['slug']);
            $table->index(['published_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('designs');
    }
};