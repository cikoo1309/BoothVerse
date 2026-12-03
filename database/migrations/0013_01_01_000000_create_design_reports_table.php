<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('design_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('reporter_user_id')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('design_id')->constrained('designs')->onDelete('cascade');
            $table->enum('reason', ['spam', 'inappropriate', 'copyright', 'other']);
            $table->text('details')->nullable();
            $table->enum('status', ['pending', 'reviewing', 'resolved', 'dismissed'])->default('pending');
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('reviewed_at')->nullable();
            $table->text('resolution_note')->nullable();
            $table->timestamps();

            $table->index(['design_id']);
            $table->index(['status']);
            $table->index(['reporter_user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('design_reports');
    }
};