<?php
declare(strict_types=1);
// Öffentlicher Einstieg des Kontaktformulars (wird als /api/contact.php hochgeladen).
// Die eigentliche Anwendung, config.php und vendor/ liegen außerhalb des Webordners.
// Pfad zum privaten Ordner: CONTACT_PRIVATE_DIR beim Build oder .kontakt-pfad.php vom Installationsskript.
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow, noarchive');
$private='__PRIVATE_DIR__';
// Ohne fest eingetragenen Pfad: Zeiger-Datei, die das Installationsskript neben diese Datei legt.
if($private==='__'.'PRIVATE_DIR__'&&is_file(__DIR__.'/.kontakt-pfad.php'))$private=(string)(include __DIR__.'/.kontakt-pfad.php');
try{
    if(($_SERVER['REQUEST_METHOD']??'')!=='POST'){header('Allow: POST');http_response_code(405);echo '{"ok":false,"status":"method"}';exit;}
    if($private==='__'.'PRIVATE_DIR__'||!is_file($private.'/core.php')||!is_file($private.'/config.php')||!is_file($private.'/vendor/autoload.php'))throw new RuntimeException('Not configured');
    require $private.'/core.php';
    require $private.'/turnstile.php';
    require $private.'/vendor/autoload.php';
    $config=require $private.'/config.php';
    $stream=fopen('php://input','rb');
    $body=stream_get_contents($stream,\Bauart\Contact\MAX_BODY+1);
    fclose($stream);
    $send=static function(array $data,array $c):bool{
        $m=new \PHPMailer\PHPMailer\PHPMailer(true);
        $m->isSMTP();$m->Host=$c['smtp_host'];$m->Port=$c['smtp_port'];
        $m->SMTPAuth=true;$m->Username=$c['smtp_username'];$m->Password=$c['smtp_password'];
        $m->SMTPSecure=\PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS;
        $m->SMTPDebug=0;$m->Timeout=15;$m->CharSet='UTF-8';
        $m->setFrom($c['smtp_username'],'BAUART Website');
        $m->addAddress($c['recipient']);$m->addReplyTo($data['email'],$data['name']);
        $m->Subject='Anfrage über bauart-nrw.de: '.$data['service'].' ('.$data['objektort'].')';
        $m->isHTML(false);$m->Body=\Bauart\Contact\messageBody($data);
        return $m->send();
    };
    echo json_encode(\Bauart\Contact\handle($_SERVER,(string)$body,$config,$private.'/rate.json',$send,time(),\Bauart\Contact\verifyTurnstile(...)),JSON_THROW_ON_ERROR);
}catch(\Bauart\Contact\Rejection $e){
    http_response_code($e->status);
    if($e->status===429)header('Retry-After: 600');
    echo json_encode(['ok'=>false,'status'=>$e->reason]);
}catch(Throwable){
    http_response_code(503);echo '{"ok":false,"status":"unavailable"}';
}
