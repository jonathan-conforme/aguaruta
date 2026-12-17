<?php

namespace Tests\Feature;

use App\Models\Company;
use App\Models\User;
use App\Notifications\SendRegistrationOtpNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;
use Mockery;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class SaaSOnboardingTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function manual_registration_sends_otp_and_redirects_to_verification_notice(): void
    {
        Notification::fake();

        $response = $this->post(route('register'), [
            'name' => 'Carlos Mendoza',
            'email' => 'carlos@distribuidoraagua.com',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
            'accepted_terms' => true,
        ]);

        $user = User::where('email', 'carlos@distribuidoraagua.com')->first();

        $this->assertNotNull($user);
        $this->assertNull($user->company_id);
        $this->assertNull($user->email_verified_at);
        $this->assertTrue((bool) $user->accepted_terms_and_privacy);
        $this->assertAuthenticatedAs($user);

        $response->assertRedirect(route('verification.otp.notice'));

        Notification::assertSentTo($user, SendRegistrationOtpNotification::class, function ($notification) {
            return strlen($notification->code) === 6 && ctype_digit($notification->code);
        });
    }

    #[Test]
    public function unverified_user_cannot_bypass_otp_to_access_company_onboarding(): void
    {
        $user = User::factory()->create([
            'company_id' => null,
            'email_verified_at' => null,
            'role' => 'admin',
        ]);

        $response = $this->actingAs($user)
            ->get(route('onboarding.company.create'));

        $response->assertRedirect(route('verification.otp.notice'));
    }

    #[Test]
    public function user_can_verify_valid_otp_and_proceed_to_company_onboarding(): void
    {
        $user = User::factory()->create([
            'company_id' => null,
            'email_verified_at' => null,
        ]);

        $validCode = '482910';
        Cache::put("registration_otp:{$user->id}", [
            'hash' => Hash::make($validCode),
            'attempts' => 0,
        ], now()->addMinutes(10));

        $response = $this->actingAs($user)
            ->post(route('verification.otp.verify'), [
                'code' => $validCode,
            ]);

        $response->assertRedirect(route('onboarding.company.create'));
        $this->assertNotNull($user->fresh()->email_verified_at);
        $this->assertNull(Cache::get("registration_otp:{$user->id}"));
    }

    #[Test]
    public function invalid_otp_increments_attempts_and_blocks_after_five_failures(): void
    {
        $user = User::factory()->create([
            'company_id' => null,
            'email_verified_at' => null,
        ]);

        Cache::put("registration_otp:{$user->id}", [
            'hash' => Hash::make('123456'),
            'attempts' => 0,
        ], now()->addMinutes(10));

        for ($i = 1; $i <= 4; $i++) {
            $response = $this->actingAs($user)
                ->post(route('verification.otp.verify'), ['code' => '000000']);

            $response->assertSessionHasErrors('code');
            $this->assertNull($user->fresh()->email_verified_at);
        }

        $fifthResponse = $this->actingAs($user)
            ->post(route('verification.otp.verify'), ['code' => '000000']);

        $fifthResponse->assertSessionHasErrors('code');
        $this->assertNull(Cache::get("registration_otp:{$user->id}"));
    }

    #[Test]
    public function otp_resend_is_rate_limited_to_once_per_minute(): void
    {
        Notification::fake();

        $user = User::factory()->create([
            'company_id' => null,
            'email_verified_at' => null,
        ]);

        $firstResend = $this->actingAs($user)
            ->post(route('verification.otp.resend'));

        $firstResend->assertSessionHas('status');
        Notification::assertSentToTimes($user, SendRegistrationOtpNotification::class, 1);

        $secondResend = $this->actingAs($user)
            ->post(route('verification.otp.resend'));

        $secondResend->assertSessionHasErrors('code');
        Notification::assertSentToTimes($user, SendRegistrationOtpNotification::class, 1);
    }

    #[Test]
    public function google_oauth_new_user_skips_otp_and_goes_directly_to_company_onboarding(): void
    {
        Notification::fake();

        $abstractUser = Mockery::mock(SocialiteUser::class);
        $abstractUser->shouldReceive('getId')->andReturn('google-uid-987654');
        $abstractUser->shouldReceive('getName')->andReturn('Ana Gómez');
        $abstractUser->shouldReceive('getEmail')->andReturn('ana.gomez@aguapura.ec');
        $abstractUser->shouldReceive('getAvatar')->andReturn('https://example.com/avatar.jpg');

        Socialite::shouldReceive('driver->user')->andReturn($abstractUser);

        $response = $this->get('/auth/google/callback');

        $user = User::where('email', 'ana.gomez@aguapura.ec')->first();

        $this->assertNotNull($user);
        $this->assertNotNull($user->email_verified_at);
        $this->assertAuthenticatedAs($user);

        Notification::assertNothingSent();
        $response->assertRedirect(route('onboarding.company.create'));
    }

    #[Test]
    public function verified_user_can_create_company_and_associate_tenant(): void
    {
        $user = User::factory()->create([
            'company_id' => null,
            'email_verified_at' => now(),
            'role' => 'admin',
        ]);

        $response = $this->actingAs($user)
            ->post(route('onboarding.company.store'), [
                'name' => 'Distribuidora Agua Azul',
                'ruc' => '0991234567001',
                'phone' => '0991234567',
                'city' => 'Yaguachi',
                'address' => 'Av. Principal 123, Yaguachi',
            ]);

        $response->assertSessionHasNoErrors();
        $user->refresh();

        $this->assertNotNull($user->company_id);
        $company = Company::find($user->company_id);

        $this->assertNotNull($company);
        $this->assertEquals('Distribuidora Agua Azul', $company->name);
        $response->assertRedirect();
    }
}