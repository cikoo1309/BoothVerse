<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('moderation_actions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('moderator_id')->constrained('users')->onDelete('cascade');
            $table->string('target_type'); // design, report, user
            $table->unsignedBigInteger('target_id');
            $table->enum('action', ['hide', 'unpublish', 'restore', 'suspend', 'warn']);
            $table->text('reason');
            $table->json('metadata')->nullable(); // Non-sensitive only
            $table->timestamps();

            $table->index(['target_type', 'target_id']);
            $table->index(['moderator_id']);
            $table->index(['action']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('moderation_actions');
    }
};