<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class PermissionMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        if (!$request->user()) {
            return $this->renderForbidden('Anda harus login untuk mengakses halaman ini.');
        }

        foreach ($permissions as $permission) {
            if ($request->user()->hasPermission($permission)) {
                return $next($request);
            }
        }

        return $this->renderForbidden('Anda tidak memiliki permission untuk mengakses halaman ini.');
    }

    /**
     * Render 403 forbidden page
     */
    protected function renderForbidden(string $message): Response
    {
        return Inertia::render('Error/403', [
            'message' => $message,
        ])->toResponse(request())->setStatusCode(403);
    }
}