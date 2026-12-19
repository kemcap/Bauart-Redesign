<?php
declare(strict_types=1);
// Lokale Prüfung der Annahmelogik ohne echten Versand: php backend/tests/contact-test.php
require __DIR__.'/../contact/core.php';
use Bauart\Contact\Rejection;
use function Bauart\Contact\handle;

$dir = sys_get_temp_dir().'/bauart-contact-test-'.bin2hex(random_bytes(4));
mkdir($dir, 0700);
$config = ['enabled'=>true,'allowed_origins'=>['https://www.bauart-nrw.de'],'smtp_host'=>'send.one.com','smtp_port'=>465,
  'smtp_username'=>'formular@example.org','smtp_password'=>'x','recipient'=>'empfang@example.org','rate_secret'=>str_repeat('a',64)];
$good = ['kundentyp'=>'privat','name'=>'Test Person','email'=>'test@example.org','telefon'=>'','objektort'=>'Gummersbach',
  'service'=>'Malerarbeiten','zeitraum'=>'Frühjahr','message'=>"Zwei Räume streichen.\nDanke",'website'=>''];
$sent = [];
$send = function(array $d) use (&$sent){ $sent[] = $d; return true; };
$n = 0; $fails = 0; $ip = 1;
function req(array $data, array $over = []): array { global $ip; return array_merge(['REQUEST_METHOD'=>'POST','HTTP_ORIGIN'=>'https://www.bauart-nrw.de','CONTENT_TYPE'=>'application/json','REMOTE_ADDR'=>'203.0.113.'.($ip++)], $over); }
function expect(string $name, callable $fn, $want) {
  global $n, $fails; $n++;
  try { $got = $fn(); } catch (Rejection $e) { $got = $e->status.':'.$e->reason; }
  $ok = $got === $want; if (!$ok) $fails++;
  echo ($ok ? 'ok   ' : 'FEHL ').$name.($ok ? '' : ' → '.json_encode($got).' statt '.json_encode($want))."\n";
}
$run = fn(array $data, array $server = [], ?array $cfg = null) => handle(req($data, $server), json_encode($data), $cfg ?? $config, $dir.'/rate.json', $send, time());

expect('gültige Anfrage', fn() => $run($good), ['ok'=>true,'status'=>'accepted']);
expect('gleiche Anfrage erneut = Duplikat ohne Versand', fn() => $run($good)['duplicate'] ?? false, true);
expect('genau ein Versand', fn() => count($sent), 1);
expect('Honeypot gefüllt', fn() => $run(['website'=>'http://spam'] + $good), '422:invalid_fields');
expect('fremder Ursprung', fn() => $run($good, ['HTTP_ORIGIN'=>'https://evil.example']), '403:origin');
expect('falscher Content-Type', fn() => $run($good, ['CONTENT_TYPE'=>'text/plain']), '415:content_type');
expect('GET', fn() => $run($good, ['REQUEST_METHOD'=>'GET']), '405:method');
expect('unbekannte Leistung', fn() => $run(['service'=>'Dachdecker'] + $good), '422:invalid_fields');
expect('unbekannter Kundentyp', fn() => $run(['kundentyp'=>'x'] + $good), '422:invalid_fields');
expect('Objektort fehlt', fn() => $run(['objektort'=>''] + $good), '422:invalid_fields');
expect('E-Mail ungültig', fn() => $run(['email'=>'kein-mail'] + $good), '422:invalid_fields');
expect('Zusatzfeld', fn() => $run(['x'=>'1'] + $good), '422:invalid_fields');
expect('Steuerzeichen im Namen', fn() => $run(['name'=>"a\nBcc: x@y"] + $good), '422:invalid_fields');
expect('Nachricht zu lang', fn() => $run(['message'=>str_repeat('ä', 5001)] + $good), '422:invalid_fields');
expect('Nachricht 5000 Umlaute passt', fn() => $run(['message'=>str_repeat('ä', 5000)] + $good)['ok'], true);
expect('Sonstiges erlaubt', fn() => $run(['service'=>'Sonstiges / mehrere Gewerke','message'=>'anders'] + $good)['ok'], true);
expect('abgeschaltet', fn() => $run($good, [], ['enabled'=>false] + $config), '503:unavailable');
expect('Turnstile Pflicht ohne Token', fn() => handle(req($good), json_encode(['message'=>'t1'] + $good), ['turnstile_required'=>true] + $config, $dir.'/rate.json', $send, time(), fn() => null) && false, '422:captcha_required');
$fixed = ['REMOTE_ADDR'=>'198.51.100.7'];
for ($i = 0; $i < 3; $i++) { try { $run(['message'=>"limit $i"] + $good, $fixed); } catch (Rejection) {} }
expect('Anfragen-Limit je IP (4. in 10 Min.)', fn() => $run(['message'=>'limit 4'] + $good, $fixed), '429:rate_limit');
$failSend = fn() => false;
expect('SMTP-Fehler', fn() => handle(req($good), json_encode(['message'=>'smtp'] + $good), $config, $dir.'/rate.json', $failSend, time()), '502:send_failed');
expect('nach SMTP-Fehler erneut möglich', fn() => handle(req($good), json_encode(['message'=>'smtp'] + $good), $config, $dir.'/rate.json', $send, time())['ok'], true);
expect('Mailtext enthält Kundentyp', fn() => str_contains(\Bauart\Contact\messageBody($good + ['x'=>1]), 'Kundentyp: Privatkunde'), true);

array_map('unlink', glob($dir.'/*')); rmdir($dir);
echo "\n$n Fälle, $fails Fehler\n";
exit($fails ? 1 : 0);
