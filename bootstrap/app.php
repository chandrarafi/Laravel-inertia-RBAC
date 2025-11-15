<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
        ]);
        
        $middleware->alias([
            'role' => \App\Http\Middleware\RoleMiddleware::class,
            'permission' => \App\Http\Middleware\PermissionMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->respond(function (\Symfony\Component\HttpFoundation\Response $response, \Throwable $exception, \Illuminate\Http\Request $request) {
            if (!app()->environment(['local', 'testing']) && in_array($response->getStatusCode(), [404, 403, 500, 503])) {
                $statusCode = $response->getStatusCode();
                
                // Only render custom pages for web requests
                if ($request->header('X-Inertia')) {
                    if ($statusCode === 404) {
                        return \Inertia\Inertia::render('Error/404', [
                            'message' => 'Halaman yang Anda cari tidak ditemukan.',
                        ])->toResponse($request)->setStatusCode(404);
                    }
                    
                    if ($statusCode === 403) {
                        return \Inertia\Inertia::render('Error/403', [
                            'message' => 'Anda tidak memiliki akses ke halaman ini.',
                        ])->toResponse($request)->setStatusCode(403);
                    }
                }
            }

            return $response;
        });
    })->create();
