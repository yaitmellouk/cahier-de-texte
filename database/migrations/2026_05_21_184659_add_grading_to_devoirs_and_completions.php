<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Add max_grade to devoirs so professors can set per-devoir scale
        Schema::table('devoirs', function (Blueprint $table) {
            $table->decimal('max_grade', 5, 2)->nullable()->after('deadline');
        });

        // Add grade + feedback to completions so professors can grade submissions
        Schema::table('devoir_completions', function (Blueprint $table) {
            $table->decimal('grade', 5, 2)->nullable()->after('submission_file_name');
            $table->text('feedback')->nullable()->after('grade');
            $table->timestamp('graded_at')->nullable()->after('feedback');
        });
    }

    public function down(): void
    {
        Schema::table('devoirs', function (Blueprint $table) {
            $table->dropColumn('max_grade');
        });

        Schema::table('devoir_completions', function (Blueprint $table) {
            $table->dropColumn(['grade', 'feedback', 'graded_at']);
        });
    }
};
