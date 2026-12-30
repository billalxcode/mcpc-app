<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case Setter = 'setter';
    case Participant = 'participant';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Admin',
            self::Setter => 'Problem Setter',
            self::Participant => 'Participant',
        };
    }
}
