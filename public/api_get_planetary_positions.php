<?php
header('Content-Type: application/json');

$earthFile = __DIR__ . '/earth_positions.json';
$marsFile = __DIR__ . '/mars_positions.json';

if (!file_exists($earthFile) || !file_exists($marsFile)) {
    http_response_code(500);
    echo json_encode(['error' => 'Missing position data files.']);
    exit;
}

$earthData = json_decode(file_get_contents($earthFile), true);
$marsData = json_decode(file_get_contents($marsFile), true);

$date = $_GET['date'] ?? date('Y-m-d');

$earthPosition = null;
foreach ($earthData as $entry) {
    if ($entry['date'] === $date) {
        $earthPosition = $entry;
        break;
    }
}

$marsPosition = null;
foreach ($marsData as $entry) {
    if ($entry['date'] === $date) {
        $marsPosition = $entry;
        break;
    }
}

if (!$earthPosition || !$marsPosition) {
    http_response_code(404);
    echo json_encode(['error' => 'Position data not found for the given date.']);
    exit;
}

// Simplified distance calculation (Euclidean distance in 2D)
$distance = sqrt(pow($marsPosition['x'] - $earthPosition['x'], 2) + pow($marsPosition['y'] - $earthPosition['y'], 2));


echo json_encode([
    'earth' => $earthPosition,
    'mars' => $marsPosition,
    'distance_km' => $distance * 1e6, // Convert millions of km to km
]);
?>