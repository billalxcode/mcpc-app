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
        ->and(Problem::count())->toBe(41)
        ->and(Course::count())->toBe(4);

    $cpp = Course::where('slug', 'pemrograman-dasar')->with('chapters.items')->firstOrFail();
    expect($cpp->chapters)->toHaveCount(12)
        ->and($cpp->chapters[0]->require_previous_chapter)->toBeFalse()
        ->and($cpp->chapters[1]->require_previous_chapter)->toBeTrue();

    $cpp2 = Course::where('slug', 'pemrograman-dasar-2')->with('chapters.items')->firstOrFail();
    expect($cpp2->chapters)->toHaveCount(8)
        ->and($cpp2->prerequisite_course_id)->toBe($cpp->id)
        ->and($cpp2->chapters[0]->require_previous_chapter)->toBeFalse()
        ->and($cpp2->chapters[1]->require_previous_chapter)->toBeTrue();

    $comp = Course::where('slug', 'pemrograman-kompetitif-dasar')->with('chapters.items')->firstOrFail();
    expect($comp->prerequisite_course_id)->toBe($cpp2->id)
        ->and($comp->chapters)->toHaveCount(8);

    $py = Course::where('slug', 'python-dasar')->with('chapters.items')->firstOrFail();
    expect($py->chapters)->toHaveCount(6)
        ->and($py->chapters[0]->require_previous_chapter)->toBeFalse()
        ->and($py->chapters[1]->require_previous_chapter)->toBeTrue();

    $this->artisan('mcpc:import-catalog')
        ->expectsOutputToContain('Imported 41 problems and 4 courses.')
        ->assertSuccessful();
});
