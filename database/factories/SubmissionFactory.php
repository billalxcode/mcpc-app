<?php

namespace Database\Factories;

use App\Enums\Verdict;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Submission>
 */
class SubmissionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'problem_id' => Problem::factory(),
            'contest_id' => null,
            'language_code' => 'cpp20',
            'source_code' => "#include <iostream>\nusing namespace std;\nint main() {\n    long long a, b;\n    cin >> a >> b;\n    cout << a + b << '\\n';\n    return 0;\n}\n",
            'verdict' => Verdict::Pending,
            'score' => 0,
            'max_time_ms' => null,
            'max_memory_kb' => null,
            'compile_output' => null,
            'judged_at' => null,
        ];
    }
}
