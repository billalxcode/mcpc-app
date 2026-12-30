<?php

use App\Enums\UserRole;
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
        Schema::table('users', function (Blueprint $table) {
            $table->string('username')->unique()->after('name');
            $table->string('role')->default(UserRole::Participant->value)->after('password');
            $table->string('institution')->nullable()->after('role');
            $table->string('city')->nullable()->after('institution');
            $table->boolean('is_majalengka_verified')->default(false)->after('city');
            $table->timestamp('majalengka_verified_at')->nullable()->after('is_majalengka_verified');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'username',
                'role',
                'institution',
                'city',
                'is_majalengka_verified',
                'majalengka_verified_at',
            ]);
        });
    }
};
