<?php

namespace App\Services\Problem;

use App\Models\Problem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use ZipArchive;

class TestCaseImportService
{
    public function storePair(Problem $problem, UploadedFile $input, UploadedFile $output, ?int $subtaskId, bool $isSample): void
    {
        $order = ($problem->testCases()->max('order') ?? 0) + 1;
        $dir = "test-cases/{$problem->id}";
        $prefix = Str::uuid()->toString();

        $problem->testCases()->create([
            'subtask_id' => $subtaskId,
            'input_path' => $input->storeAs($dir, "{$prefix}.in", 'local'),
            'output_path' => $output->storeAs($dir, "{$prefix}.out", 'local'),
            'is_sample' => $isSample,
            'order' => $order,
        ]);
    }

    public function importZip(Problem $problem, UploadedFile $archive, ?int $subtaskId): int
    {
        $pairs = $this->extractZipPairs($archive);
        if ($pairs === []) {
            return 0;
        }

        return $this->persistPairs($problem, $pairs, $subtaskId);
    }

    /**
     * @return array<string, array{in?: string, out?: string}>
     */
    private function extractZipPairs(UploadedFile $archive): array
    {
        $zip = new ZipArchive;
        if ($zip->open($archive->getRealPath()) !== true) {
            return [];
        }

        $pairs = [];
        for ($i = 0; $i < $zip->numFiles; $i++) {
            $pairs = $this->collectZipEntry($zip, $i, $pairs);
        }
        $zip->close();
        ksort($pairs, SORT_NATURAL);

        return $pairs;
    }

    /**
     * @param  array<string, array{in?: string, out?: string}>  $pairs
     * @return array<string, array{in?: string, out?: string}>
     */
    private function collectZipEntry(ZipArchive $zip, int $index, array $pairs): array
    {
        $name = $zip->getNameIndex($index);
        if (! is_string($name) || str_contains($name, '..') || str_ends_with($name, '/')) {
            return $pairs;
        }
        $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
        if ($ext !== 'in' && $ext !== 'out') {
            return $pairs;
        }
        $base = pathinfo($name, PATHINFO_DIRNAME).'/'.pathinfo($name, PATHINFO_FILENAME);
        $pairs[$base][$ext] = (string) $zip->getFromIndex($index);

        return $pairs;
    }

    /**
     * @param  array<string, array{in?: string, out?: string}>  $pairs
     */
    private function persistPairs(Problem $problem, array $pairs, ?int $subtaskId): int
    {
        $order = ($problem->testCases()->max('order') ?? 0) + 1;
        $imported = 0;
        foreach ($pairs as $contents) {
            if (! isset($contents['in'], $contents['out'])) {
                continue;
            }
            $this->saveRawPair($problem, $subtaskId, $contents['in'], $contents['out'], $order++);
            $imported++;
        }

        return $imported;
    }

    private function saveRawPair(Problem $problem, ?int $subtaskId, string $in, string $out, int $order): void
    {
        $prefix = Str::uuid()->toString();
        $inPath = "test-cases/{$problem->id}/{$prefix}.in";
        $outPath = "test-cases/{$problem->id}/{$prefix}.out";

        Storage::disk('local')->put($inPath, $in);
        Storage::disk('local')->put($outPath, $out);

        $problem->testCases()->create([
            'subtask_id' => $subtaskId, 'input_path' => $inPath, 'output_path' => $outPath,
            'is_sample' => false, 'order' => $order,
        ]);
    }
}
