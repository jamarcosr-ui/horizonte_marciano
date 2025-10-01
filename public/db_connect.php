<?php
function getDbConnection() {
    $servername = "localhost";
    $username = "u488581551_marciano";
    $password = "Salamanca.6953";
    $dbname = "u488581551_horizonte_marc";

    // Crear conexión
    $conn = new mysqli($servername, $username, $password, $dbname);

    // Verificar conexión
    if ($conn->connect_error) {
        die("Conexión fallida: " . $conn->connect_error);
    }
    return $conn;
}
?>