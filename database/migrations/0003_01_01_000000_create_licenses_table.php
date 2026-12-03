<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('licenses', function (Blueprint $table) {
            $table->id();
            $table->string('identifier')->unique(); // cc0, by, by-sa, by-nc
            $table->string('name');
            $table->string('version'); // 1.0, 4.0
            $table->string('official_url');
            $table->boolean('allows_commercial')->default(true);
            $table->boolean('allows_modification')->default(true);
            $table->boolean('allows_redistribution')->default(true);
            $table->boolean('requires_attribution')->default(false);
            $table->boolean('requires_share_alike')->default(false);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('licenses');
    }
};