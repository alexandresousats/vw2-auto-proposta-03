<?php

/*
 * public_html/cms/index.php — Hostinger.
 * A pasta pública do Laravel fica em public_html/cms e o resto do app em
 * cms-app/, ao lado de public_html, fora do alcance da web.
 */

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

$base = __DIR__.'/../../cms-app';

if (file_exists($maintenance = $base.'/storage/framework/maintenance.php')) {
    require $maintenance;
}

require $base.'/vendor/autoload.php';

/** @var Application $app */
$app = require_once $base.'/bootstrap/app.php';

$app->usePublicPath(__DIR__);

$app->handleRequest(Request::capture());
