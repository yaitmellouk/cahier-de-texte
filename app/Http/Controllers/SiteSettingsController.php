<?php

namespace App\Http\Controllers;

use App\Models\SiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class SiteSettingsController extends Controller
{
    public function __construct()
    {
        $this->middleware(function ($request, $next) {
            if (auth()->user()->role !== 'admin') {
                abort(403, 'Unauthorized action.');
            }
            return $next($request);
        });
    }

    /**
     * Display the settings page.
     */
    public function edit(): Response
    {
        return Inertia::render('Settings/SiteSettings', [
            'settings' => SiteSetting::allSettings(),
        ]);
    }

    /**
     * Update site settings.
     */
    public function update(Request $request): RedirectResponse
    {
        $request->validate([
            'site_name' => ['required', 'string', 'max:255'],
            'logo'      => ['nullable', 'image', 'mimes:jpg,jpeg,png,svg,webp', 'max:2048'],
            'favicon'   => ['nullable', 'image', 'mimes:ico,png,svg', 'max:512'],
        ]);

        // Update site name
        SiteSetting::set('site_name', $request->input('site_name'));

        // Handle logo upload
        if ($request->hasFile('logo')) {
            $oldLogo = SiteSetting::get('logo_path');
            if ($oldLogo) {
                Storage::disk('public')->delete($oldLogo);
            }
            $path = $request->file('logo')->store('branding', 'public');
            SiteSetting::set('logo_path', $path);
        }

        // Handle favicon upload
        if ($request->hasFile('favicon')) {
            $oldFavicon = SiteSetting::get('favicon_path');
            if ($oldFavicon) {
                Storage::disk('public')->delete($oldFavicon);
            }
            $path = $request->file('favicon')->store('branding', 'public');
            SiteSetting::set('favicon_path', $path);
        }

        SiteSetting::clearCache();

        return redirect()->route('settings.site')->with('status', 'settings-updated');
    }

    /**
     * Remove the logo.
     */
    public function deleteLogo(): RedirectResponse
    {
        $path = SiteSetting::get('logo_path');
        if ($path) {
            Storage::disk('public')->delete($path);
            SiteSetting::set('logo_path', null);
            SiteSetting::clearCache();
        }
        return redirect()->route('settings.site');
    }

    /**
     * Remove the favicon.
     */
    public function deleteFavicon(): RedirectResponse
    {
        $path = SiteSetting::get('favicon_path');
        if ($path) {
            Storage::disk('public')->delete($path);
            SiteSetting::set('favicon_path', null);
            SiteSetting::clearCache();
        }
        return redirect()->route('settings.site');
    }
}
