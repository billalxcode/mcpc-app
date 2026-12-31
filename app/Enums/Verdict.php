<?php

namespace App\Enums;

enum Verdict: string
{
    case Pending = 'pending';
    case Judging = 'judging';
    case Accepted = 'accepted';
    case WrongAnswer = 'wrong_answer';
    case TimeLimitExceeded = 'time_limit_exceeded';
    case MemoryLimitExceeded = 'memory_limit_exceeded';
    case OutputLimitExceeded = 'output_limit_exceeded';
    case RuntimeError = 'runtime_error';
    case CompilationError = 'compilation_error';
    case SystemError = 'system_error';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Pending',
            self::Judging => 'Judging',
            self::Accepted => 'Accepted',
            self::WrongAnswer => 'Wrong Answer',
            self::TimeLimitExceeded => 'Time Limit Exceeded',
            self::MemoryLimitExceeded => 'Memory Limit Exceeded',
            self::OutputLimitExceeded => 'Output Limit Exceeded',
            self::RuntimeError => 'Runtime Error',
            self::CompilationError => 'Compilation Error',
            self::SystemError => 'System Error',
        };
    }
}
