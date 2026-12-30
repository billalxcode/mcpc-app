<?php

namespace Database\Factories;

use App\Enums\ContestType;
use App\Models\Contest;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Contest>
 */
class ContestFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = 'MCPC '.fake()->unique()->words(2, true);
        $startAt = now()->addDay();

        return [
            'slug' => Str::slug($title),
            'title' => $title,
            'description_md' => 'Kontes pemrograman kompetitif terbuka Majalengka.',
            'type' => ContestType::Icpc,
            'start_at' => $startAt,
            'end_at' => $startAt->copy()->addHours(3),
            'freeze_at' => $startAt->copy()->addHours(2),
            'is_public' => true,
        ];
    }
}
