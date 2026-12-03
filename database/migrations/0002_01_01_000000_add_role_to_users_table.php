<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['user', 'moderator', 'admin'])->default('user')->after('email');
            $table->string('profile_image_path')->nullable()->after('role');
            $table->text('bio')->nullable()->after('profile_image_path');
            $table->enum('status', ['active', 'suspended', 'pending_deletion', 'deleted'])->default('active')->after('bio');
            $table->timestamp('published_at')->nullable()->after('status');
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'profile_image_path', 'bio', 'status', 'published_at']);
            $table->dropSoftDeletes();
        });
    }
};