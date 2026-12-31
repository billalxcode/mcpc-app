<?php

namespace App\Console\Commands;

use App\Enums\UserRole;
use App\Models\User;
use App\Services\Seeder\DataDrivenCatalogImporter;
use Illuminate\Console\Command;

class ImportCatalogCommand extends Command
{
    protected $signature = 'mcpc:import-catalog {--path= : Custom path to catalog directory}';

    protected $description = 'Import problems and courses from database/data JSON and Markdown files';

    public function handle(DataDrivenCatalogImporter $importer): int
    {
        $author = User::query()->where('role', UserRole::Admin)->first() ?? User::query()->first();
        if (! $author) {
            $this->error('Tidak ada user di database. Jalankan DatabaseSeeder terlebih dahulu.');

            return self::FAILURE;
        }

        $pathOption = $this->option('path');
        $result = $importer->import($author, is_string($pathOption) && $pathOption !== '' ? $pathOption : null);
        $this->info("Imported {$result['problems']} problems and {$result['courses']} courses.");

        return self::SUCCESS;
    }
}
