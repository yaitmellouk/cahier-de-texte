<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('devoir_completions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('devoir_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete(); // student
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->unique(['devoir_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('devoir_completions');
    }
};
