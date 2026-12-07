<?php

namespace App\Models;

/**
 * A toast notification payload. Not persisted: flashed to the session by the
 * `toast()` helper and shared to the page as the `toasts` prop.
 */
class Toast
{
    /**
     * Build the validated payload used by the `toast()` helper.
     *
     * @return array{type: string, title: string|null, message: string, position: string}
     */
    public static function payload(
        string $type,
        string $message,
        ?string $title = null,
        string $position = ToastPosition::TOP_RIGHT,
    ): array {
        return [
            'type' => ToastType::normalize($type),
            'title' => $title,
            'message' => $message,
            'position' => ToastPosition::normalize($position),
        ];
    }
}
