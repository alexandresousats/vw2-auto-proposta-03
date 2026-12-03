<?php

namespace App\Providers\Filament;

use App\Filament\Pages\Dashboard;
use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\AuthenticateSession;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Navigation\NavigationGroup;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Support\Colors\Color;
use Filament\Enums\ThemeMode;
use Filament\Support\Enums\Width;
use Filament\View\PanelsRenderHook;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\View\Middleware\ShareErrorsFromSession;

class AdminPanelProvider extends PanelProvider
{
    /** Tinta: neutro deslocado para o escuro, para que botões e links (tom 600) saiam quase pretos. */
    private const INK = [
        50 => 'oklch(0.985 0 0)',
        100 => 'oklch(0.967 0 0)',
        200 => 'oklch(0.922 0 0)',
        300 => 'oklch(0.85 0 0)',
        400 => 'oklch(0.72 0 0)',
        500 => 'oklch(0.32 0 0)',
        600 => 'oklch(0.205 0 0)',
        700 => 'oklch(0.18 0 0)',
        800 => 'oklch(0.16 0 0)',
        900 => 'oklch(0.145 0 0)',
        950 => 'oklch(0.12 0 0)',
    ];

    public function panel(Panel $panel): Panel
    {
        return $panel
            ->default()
            ->id('admin')
            ->path('admin')
            ->login()
            ->passwordReset()
            ->profile(isSimple: false)
            ->brandName('VW2 Digital')
            ->brandLogo(fn () => view('filament.brand-logo'))
            ->brandLogoHeight('1.25rem')
            ->favicon(asset('brand/favicon.svg'))
            // Monocromático: toda paleta é neutra. A única cor do painel fica
            // nas setas de tendência e nas linhas dos gráficos (theme.css).
            ->colors([
                'primary' => self::INK,
                'gray' => Color::Neutral,
                'info' => Color::Neutral,
                'success' => Color::Neutral,
                'warning' => Color::Neutral,
                'danger' => Color::Neutral,
            ])
            ->font('Inter')
            ->defaultThemeMode(ThemeMode::Light)
            ->viteTheme('resources/css/filament/admin/theme.css')
            ->maxContentWidth(Width::ScreenTwoExtraLarge)
            // Sem header: logo, busca e usuário ficam na sidebar.
            ->topbar(false)
            ->sidebarWidth('16rem')
            ->renderHook(PanelsRenderHook::SIDEBAR_FOOTER, fn () => view('filament.sidebar-footer'))
            ->spa()
            ->unsavedChangesAlerts()
            ->globalSearchKeyBindings(['command+k', 'ctrl+k'])
            ->navigationGroups([
                NavigationGroup::make('Comercial'),
                NavigationGroup::make('Páginas'),
                NavigationGroup::make('Conteúdo do site'),
                NavigationGroup::make('Sistema')->collapsed(),
            ])
            ->discoverResources(in: app_path('Filament/Resources'), for: 'App\Filament\Resources')
            ->discoverPages(in: app_path('Filament/Pages'), for: 'App\Filament\Pages')
            ->pages([Dashboard::class])
            ->discoverWidgets(in: app_path('Filament/Widgets'), for: 'App\Filament\Widgets')
            ->widgets([])
            ->middleware([
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                AuthenticateSession::class,
                ShareErrorsFromSession::class,
                PreventRequestForgery::class,
                SubstituteBindings::class,
                DisableBladeIconComponents::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ]);
    }
}
