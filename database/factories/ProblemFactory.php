<?php

namespace Database\Factories;

use App\Enums\ScoringType;
use App\Models\Problem;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Problem>
 */
class ProblemFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->unique()->sentence(3);

        return [
            'slug' => Str::slug($title),
            'title' => $title,
            'statement_md' => <<<'MD'
## Deskripsi

Diberikan dua bilangan bulat $A$ dan $B$. Cetak hasil penjumlahan $A + B$.
MD,
            'time_limit_ms' => 1000,
            'memory_limit_kb' => 262144,
            'scoring_type' => ScoringType::Icpc,
            'difficulty' => 'easy',
            'tags' => ['dasar'],
            'is_public' => true,
            'author_id' => User::factory()->setter(),
        ];
    }

    public function ioi(): static
    {
        return $this->state(fn (array $attributes) => [
            'scoring_type' => ScoringType::Ioi,
        ]);
    }
}
