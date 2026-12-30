<?php

use App\Enums\ScoringType;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('problems', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->longText('statement_md');
            $table->unsignedInteger('time_limit_ms')->default(1000);
            $table->unsignedInteger('memory_limit_kb')->default(262144);
            $table->string('scoring_type')->default(ScoringType::Icpc->value);
            $table->boolean('is_public')->default(false);
            $table->foreignId('author_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('problem_subtasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('problem_id')->constrained('problems')->cascadeOnDelete();
            $table->string('name');
            $table->unsignedInteger('points')->default(100);
            $table->unsignedInteger('order')->default(0);
            $table->timestamps();
        });

        Schema::create('problem_test_cases', function (Blueprint $table) {
            $table->id();
            $table->foreignId('problem_id')->constrained('problems')->cascadeOnDelete();
            $table->foreignId('subtask_id')->nullable()->constrained('problem_subtasks')->nullOnDelete();
            $table->string('input_path');
            $table->string('output_path');
            $table->boolean('is_sample')->default(false);
            $table->unsignedInteger('order')->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('problem_test_cases');
        Schema::dropIfExists('problem_subtasks');
        Schema::dropIfExists('problems');
    }
};
