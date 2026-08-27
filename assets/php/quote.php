<?php
/**
 * TreeTrim template - "Request a Free Quote" form handler.
 * Requires a PHP-enabled host (PHP 7.4+) with mail() available,
 * or update $useSmtp / swap in PHPMailer for SMTP sending.
 */

header('Content-Type: application/json');

// ---- Configuration -------------------------------------------------
$recipientEmail = "info@yourdomain.com";   // <-- change to your business email
$siteName       = "TreeTrim";

function respond($success, $message) {
    echo json_encode(["success" => $success, "message" => $message]);
    exit;
}

function clean($value) {
    return htmlspecialchars(strip_tags(trim($value)), ENT_QUOTES, 'UTF-8');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, "Invalid request method.");
}

$name        = isset($_POST['name']) ? clean($_POST['name']) : '';
$email       = isset($_POST['email']) ? clean($_POST['email']) : '';
$phone       = isset($_POST['phone']) ? clean($_POST['phone']) : '';
$city        = isset($_POST['city']) ? clean($_POST['city']) : '';
$interest    = isset($_POST['interest']) ? clean($_POST['interest']) : '';
$details     = isset($_POST['details']) ? clean($_POST['details']) : '';

if (!empty($_POST['website'])) { // honeypot
    respond(true, "Thanks! Your quote request has been received.");
}

if (empty($name) || empty($email) || empty($phone)) {
    respond(false, "Please fill in your name, email and phone number.");
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, "Please enter a valid email address.");
}

$body  = "New free-quote request from the $siteName website.\n\n";
$body .= "Name: $name\n";
$body .= "Email: $email\n";
$body .= "Phone: $phone\n";
if ($city) $body .= "City: $city\n";
if ($interest) $body .= "Interested In: $interest\n";
if ($details) $body .= "Details:\n$details\n";

$headers   = [];
$headers[] = "From: {$siteName} Website <no-reply@" . preg_replace('/^www\./', '', $_SERVER['HTTP_HOST'] ?? 'yourdomain.com') . ">";
$headers[] = "Reply-To: $name <$email>";
$headers[] = "X-Mailer: PHP/" . phpversion();
$headers[] = "Content-Type: text/plain; charset=UTF-8";

$sent = @mail($recipientEmail, "[$siteName] New Free Quote Request", $body, implode("\r\n", $headers));

if ($sent) {
    respond(true, "Thank you, $name! Your quote request has been received — we'll contact you shortly.");
} else {
    respond(false, "Sorry, we could not send your request right now. Please call us directly or try again later.");
}
