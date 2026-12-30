<?php

use App\Enums\ScoringType;
use App\Models\Problem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

test('participants cannot access problem management routes', function () {
    $participant = User::factory()->create();

    $this->actingAs($participant)
        ->get('/admin/problems')
        ->assertForbidden();

    $this->actingAs($participant)
        ->post('/admin/problems', [])
        ->assertForbidden();
});

test('problem setter can create ioi problem with subtasks and test cases', function () {
    Storage::fake('local');

    $setter = User::factory()->setter()->create();

    $this->actingAs($setter)
        ->post('/admin/problems', [
            'title' => 'Penjumlahan Sederhana',
            'slug' => 'penjumlahan-sederhana',
            'statement_md' => 'Hitung $A + B$.',
            'time_limit_ms' => 1000,
            'memory_limit_kb' => 262144,
            'scoring_type' => ScoringType::Ioi->value,
            'is_public' => true,
        ])
        ->assertRedirect();

    $problem = Problem::where('slug', 'penjumlahan-sederhana')->firstOrFail();
    expect($problem->subtasks)->toHaveCount(1);
    $subtask = $problem->subtasks->first();

    $this->actingAs($setter)
        ->post("/admin/problems/{$problem->id}/test-cases", [
            'input_file' => UploadedFile::fake()->createWithContent('1.in', "2 3\n"),
            'output_file' => UploadedFile::fake()->createWithContent('1.out', "5\n"),
            'subtask_id' => $subtask->id,
            'is_sample' => true,
        ])
        ->assertRedirect();

    $problem->refresh();
    expect($problem->testCases)->toHaveCount(1);

    $testCase = $problem->testCases->first();
    Storage::disk('local')->assertExists($testCase->input_path);
    Storage::disk('local')->assertExists($testCase->output_path);
});
