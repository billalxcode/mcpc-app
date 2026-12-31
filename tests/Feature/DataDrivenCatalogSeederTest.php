<?php

use App\Models\Contest;
use App\Models\Course;
use App\Models\Problem;
use App\Models\Sponsor;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

test('database seeder imports data-driven problems and courses without dummy data', function () {
    Storage::fake('local');

    $this->seed(DatabaseSeeder::class);

    expect(User::count())->toBe(1)
        ->and(User::firstOrFail()->username)->toBe('admin')
        ->and(Contest::count())->toBe(0)
        ->and(Sponsor::count())->toBe(0)
        ->and(Problem::count())->toBe(26)
        ->and(Course::count())->toBe(3);

    $cpp = Course::where('slug', 'pemrograman-dasar')->with('chapters.items')->firstOrFail();
    expect($cpp->chapters)->toHaveCount(12)
        ->and($cpp->chapters[0]->require_previous_chapter)->toBeFalse()
        ->and($cpp->chapters[1]->require_previous_chapter)->toBeTrue();

    $this->artisan('mcpc:import-catalog')
        ->expectsOutputToContain('Imported 26 problems and 3 courses.')
        ->assertSuccessful();
});
