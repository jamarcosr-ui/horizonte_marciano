<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

function process_planet_csv($inputFile, $outputFile) {
    $fileContent = file_get_contents($inputFile);
    if ($fileContent === false) {
        echo "Error: No se pudo leer el archivo {$inputFile}.";
        return;
    }

    $lines = explode("\r\n", $fileContent);
    $data = [];

    // Omitir la cabecera
    for ($i = 1; $i < count($lines); $i++) {
        $line = trim($lines[$i]);
        if (empty($line)) continue;

        // Eliminar el prefijo "A,D, "
        $line = preg_replace('/^ A,D, / ', '', $line);

        $parts = explode(';', $line);
        if (count($parts) < 4) continue;

        // Limpiar fecha
        $dateStr = trim(explode(',', $parts[0])[0]);
        $date = DateTime::createFromFormat('Y-M-d H:i:s', $dateStr);
        if (!$date) continue;
        $formattedDate = $date->format('Y-m-d');

        // Limpiar coordenadas
        $x = (float)str_replace([' ', '.', ','], ['', '', '.'], trim($parts[1]));
        $y = (float)str_replace([' ', '.', ','], ['', '', '.'], trim($parts[2]));
        $z = (float)str_replace([' ', '.', ','], ['', '', '.'], trim($parts[3]));

        $data[] = [
            'date' => $formattedDate,
            'x' => $x,
            'y' => $y,
            'z' => $z
        ];
    }

    if (file_put_contents($outputFile, json_encode($data, JSON_PRETTY_PRINT))) {
        echo "Archivo {$outputFile} creado con éxito.\n";
    } else {
        echo "Error: No se pudo escribir en el archivo {$outputFile}.\n";
    }
}

// Procesar ambos archivos
process_planet_csv(__DIR__ . '/coordenadastierra.csv', __DIR__ . '/earth_positions.json');
process_planet_csv(__DIR__ . '/coordenadasmarte.csv', __DIR__ . '/mars_positions.json');

?>