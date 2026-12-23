<?php
declare(strict_types=1);
// Kontaktformular BAUART: Annahme, Prüfung, Rate-Limit, Doppelsendeschutz.
// Übernommen von CreAid-Media (backend/contact/core.php), angepasst an die Felder des BAUART-Formulars.
namespace Bauart\Contact;

const MAX_BODY = 32768;
const RECEIPT_TTL = 600;
const CUSTOMER_TYPES = ['privat' => 'Privatkunde', 'immobilienwirtschaft' => 'Immobilienwirtschaft'];

final class Rejection extends \RuntimeException {
    public function __construct(public readonly int $status, public readonly string $reason){parent::__construct($reason);}
}

// Erlaubte Leistungen: services.json wird beim Build aus src/_data/services.json erzeugt (scripts/contact-services.mjs).
function services(): array {
    static $list = null;
    if ($list === null) {
        $raw = @file_get_contents(__DIR__.'/services.json');
        $data = $raw === false ? null : json_decode($raw, true);
        if (!is_array($data) || !array_is_list($data) || $data === []) throw new Rejection(503, 'unavailable');
        $list = array_values(array_filter($data, 'is_string'));
    }
    return $list;
}

function validate(array $input): array {
    $limits = ['kundentyp'=>40,'name'=>120,'email'=>254,'telefon'=>40,'objektort'=>120,'service'=>100,'zeitraum'=>80,'message'=>5000,'website'=>200];
    if(array_diff_key($input,$limits)) throw new Rejection(422,'invalid_fields');
    $out=[];
    foreach($limits as $key=>$max){
        $value=$input[$key]??'';
        if(!is_string($value)||!mb_check_encoding($value,'UTF-8')||mb_strlen($value,'UTF-8')>$max) throw new Rejection(422,'invalid_fields');
        if($key==='message'){
            if(preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u',$value))throw new Rejection(422,'invalid_fields');
        }elseif(preg_match('/[\x00-\x1F\x7F]/u',$value))throw new Rejection(422,'invalid_fields');
        $out[$key]=trim($value);
    }
    // Honeypot: Menschen sehen das Feld nicht und lassen es leer.
    if($out['website']!=='')throw new Rejection(422,'invalid_fields');
    if(!isset(CUSTOMER_TYPES[$out['kundentyp']])||$out['name']===''||$out['objektort']===''||$out['message']===''
        ||!filter_var($out['email'],FILTER_VALIDATE_EMAIL)||!in_array($out['service'],services(),true))throw new Rejection(422,'invalid_fields');
    unset($out['website']);
    return $out;
}

// Begrenzte, gesperrte Zähler außerhalb des Webordners. Keine IP im Klartext, keine Nachricht gespeichert.
function rateLimit(string $file,string $ip,string $secret,int $now): void {
    if(strlen($secret)<64||!filter_var($ip,FILTER_VALIDATE_IP))throw new Rejection(503,'unavailable');
    $fp=@fopen($file,'c+b');if(!$fp)throw new Rejection(503,'unavailable');
    @chmod($file,0600);
    try{
        if(!flock($fp,LOCK_EX))throw new Rejection(503,'unavailable');
        $stored=stream_get_contents($fp,262145);
        if($stored===false||strlen($stored)>262144)throw new Rejection(503,'unavailable');
        $rows=$stored===''?[]:json_decode($stored,true);
        if(!is_array($rows))throw new Rejection(503,'unavailable');
        $rows=array_filter($rows,static fn($v)=>is_array($v)&&isset($v['start'],$v['n'])&&is_int($v['start'])&&is_int($v['n'])&&$v['start']>$now-600);
        $key=hash_hmac('sha256',$ip,$secret);
        $global=$rows['global']??['start'=>$now,'n'=>0];
        $row=$rows[$key]??['start'=>$now,'n'=>0];
        if($row['n']>=3||$global['n']>=30||count($rows)>1000)throw new Rejection(429,'rate_limit');
        $row['n']++;$global['n']++;$rows[$key]=$row;$rows['global']=$global;
        $json=json_encode($rows,JSON_THROW_ON_ERROR);
        rewind($fp);
        if(!ftruncate($fp,0)||fwrite($fp,$json)!==strlen($json)||!fflush($fp))throw new Rejection(503,'unavailable');
    }finally{flock($fp,LOCK_UN);fclose($fp);}
}

function messageBody(array $d): string {
    return "Kundentyp: ".CUSTOMER_TYPES[$d['kundentyp']]
        ."\nName / Firma: ".$d['name']
        ."\nE-Mail: ".$d['email']
        ."\nTelefon: ".$d['telefon']
        ."\nObjektort: ".$d['objektort']
        ."\nLeistung: ".$d['service']
        ."\nZeitraum: ".$d['zeitraum']
        ."\n\nProjektbeschreibung:\n".$d['message']
        ."\n\n-- \nGesendet über das Kontaktformular auf bauart-nrw.de";
}

function checkConfig(array $c): void {
    if(($c['enabled']??false)!==true||!is_array($c['allowed_origins']??null)||!filter_var($c['smtp_username']??'',FILTER_VALIDATE_EMAIL)||!filter_var($c['recipient']??'',FILTER_VALIDATE_EMAIL)||!is_string($c['smtp_password']??null)||$c['smtp_password']===''||!is_string($c['rate_secret']??null)||strlen($c['rate_secret'])<64||!is_string($c['smtp_host']??null)||!preg_match('/^[a-z0-9.-]+$/iD',$c['smtp_host'])||($c['smtp_port']??0)!==465)throw new Rejection(503,'unavailable');
}

// Zustellungen reservieren und vermerken, ohne die Sperre während des SMTP-Versands zu halten.
function updateReceipts(string $file, int $now, callable $update): mixed {
    $lock = @fopen($file.'.lock', 'c+b');
    if ($lock === false) throw new Rejection(503, 'unavailable');
    @chmod($file.'.lock', 0600);
    $temporary = null;
    try {
        if (!flock($lock, LOCK_EX)) throw new Rejection(503, 'unavailable');
        $stored = is_file($file) ? @file_get_contents($file, false, null, 0, 65537) : '{}';
        if ($stored === false || strlen($stored) > 65536) throw new Rejection(503, 'unavailable');
        $receipts = json_decode($stored, true);
        if (!is_array($receipts)) throw new Rejection(503, 'unavailable');
        $receipts = array_filter($receipts, static fn(array $entry): bool => $entry['expires'] > $now);
        $before = $receipts;
        $result = $update($receipts);
        if ($receipts !== $before) {
            $json = json_encode($receipts, JSON_THROW_ON_ERROR);
            $temporary = @tempnam(dirname($file), 'receipt-');
            if ($temporary === false || !chmod($temporary, 0600) ||
                @file_put_contents($temporary, $json) !== strlen($json) || !@rename($temporary, $file)) {
                throw new Rejection(503, 'unavailable');
            }
        }
        return $result;
    } finally {
        if (is_string($temporary) && is_file($temporary)) @unlink($temporary);
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function sendOnce(array $data, array $config, string $file, callable $send, int $now): bool {
    $normalized = $data;
    $normalized['email'] = strtolower($data['email']);
    $normalized['message'] = str_replace(["\r\n", "\r"], "\n", $data['message']);
    $key = hash_hmac('sha256', json_encode($normalized, JSON_THROW_ON_ERROR), $config['rate_secret']);
    $state = updateReceipts($file, $now, static function (array &$receipts) use ($key, $now): ?string {
        if (isset($receipts[$key])) return $receipts[$key]['status'];
        $receipts[$key] = ['status' => 'pending', 'expires' => $now + RECEIPT_TTL];
        return null;
    });
    if ($state === 'accepted') return false;
    if ($state === 'pending') throw new Rejection(409, 'in_progress');

    try {
        $accepted = $send($data, $config) === true;
    } catch (\Throwable) {
        $accepted = false;
    }
    try {
        updateReceipts($file, $now, static function (array &$receipts) use ($accepted, $key, $now): void {
            if ($accepted) {
                $receipts[$key] = ['status' => 'accepted', 'expires' => $now + RECEIPT_TTL];
            } else {
                unset($receipts[$key]);
            }
        });
    } catch (\Throwable) {
        error_log('BAUART contact: delivery receipt update failed');
    }
    if (!$accepted) throw new Rejection(502, 'send_failed');
    return true;
}

function decodeObject(string $body): array {
    try{$raw=json_decode($body,true,16,JSON_THROW_ON_ERROR);}catch(\JsonException){throw new Rejection(400,'invalid_json');}
    if(!is_array($raw)||array_is_list($raw))throw new Rejection(400,'invalid_json');
    return $raw;
}

function handle(array $server,string $body,array $config,string $rateFile,callable $send,int $now,?callable $verify=null): array {
    if(($server['REQUEST_METHOD']??'')!=='POST')throw new Rejection(405,'method');
    checkConfig($config);
    $origin=$server['HTTP_ORIGIN']??'';
    if(!in_array($origin, $config['allowed_origins'],true))throw new Rejection(403,'origin');
    // Turnstile-Prüfung an den tatsächlich erlaubten Ursprung binden.
    if(isset($config['turnstile_hostnames'])){
        $hostname=parse_url($origin,PHP_URL_HOST);
        if(!is_array($config['turnstile_hostnames'])||!is_string($hostname)||!in_array($hostname,$config['turnstile_hostnames'],true))throw new Rejection(503,'captcha_unavailable');
        $config['turnstile_hostname']=$hostname;
    }
    if(!preg_match('~^application/json(?:\s*;|$)~i',$server['CONTENT_TYPE']??''))throw new Rejection(415,'content_type');
    if((int)($server['CONTENT_LENGTH']??0)>MAX_BODY||strlen($body)>MAX_BODY)throw new Rejection(413,'too_large');
    rateLimit($rateFile,(string)($server['REMOTE_ADDR']??''),$config['rate_secret'],$now);
    $raw=decodeObject($body);
    $token=$raw['turnstile_token']??'';
    unset($raw['turnstile_token']);
    $data=validate($raw);
    if(($config['turnstile_required']??false)===true){
        if(!is_string($token)||$token==='')throw new Rejection(422,'captcha_required');
        if($verify===null)throw new Rejection(503,'captcha_unavailable');
        $verify($token,$config);
    }
    $sent = sendOnce($data, $config, $rateFile.'.receipts', $send, $now);
    $result = ['ok' => true, 'status' => 'accepted'];
    if (!$sent) $result['duplicate'] = true;
    return $result;
}
