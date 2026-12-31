<?php

namespace App\Http\Controllers;

use App\Enums\Verdict;
use App\Models\Problem;
use App\Services\Grader\GraderClientInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Throwable;

class ProblemRunController extends Controller
{
    public function __invoke(Request $request, Problem $problem, GraderClientInterface $grader): JsonResponse
    {
        if (! $problem->is_public && ! $request->user()?->isSetterOrAdmin()) {
            abort(404);
        }

        $validated = $this->validateRunRequest($request);

        return $this->executeSampleRun($problem, $grader, $validated);
    }

    /**
     * @return array{language_code: string, source_code: string, stdin?: string|null}
     */
    private function validateRunRequest(Request $request): array
    {
        $codes = array_keys(config('grader.languages', []));

        return $request->validate([
            'language_code' => ['required', 'string', Rule::in($codes)],
            'source_code' => ['required', 'string', 'max:262144'],
            'stdin' => ['nullable', 'string', 'max:1048576'],
        ]);
    }

    /**
     * @param  array{language_code: string, source_code: string, stdin?: string|null}  $validated
     */
    private function executeSampleRun(Problem $problem, GraderClientInterface $grader, array $validated): JsonResponse
    {
        try {
            $res = $grader->runSample($validated['language_code'], $validated['source_code'], (string) ($validated['stdin'] ?? ''), $problem->time_limit_ms, $problem->memory_limit_kb);
            $verdict = $res['verdict'] instanceof Verdict ? $res['verdict'] : Verdict::SystemError;

            return response()->json([
                'compiled' => $res['compiled'], 'compile_output' => $res['compile_output'],
                'compile_time_ms' => $res['compile_time_ms'], 'verdict' => $verdict->value,
                'verdict_label' => $verdict->label(), 'stdout' => $res['stdout'],
                'time_ms' => $res['time_ms'], 'memory_kb' => $res['memory_kb'],
            ]);
        } catch (Throwable) {
            return response()->json(['message' => 'Worker sandbox tidak merespons.'], 502);
        }
    }
}
