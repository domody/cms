<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class InviteUser extends Notification
{
    public function __construct(public string $token) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $app = config('app.name');
        $days = (int) (config('auth.passwords.invites.expire') / 1440);

        return (new MailMessage)
            ->subject("You've been invited to {$app}")
            ->greeting("Hello {$notifiable->name},")
            ->line("You've been invited to {$app}. Set a password to finish creating your account.")
            ->action('Set your password', route('invite.show', ['token' => $this->token, 'email' => $notifiable->email]))
            ->line("This link expires in {$days} days. If it has expired, ask an administrator to send a new one.");
    }
}
