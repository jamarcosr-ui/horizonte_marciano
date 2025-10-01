<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

require_once 'includes/martian_functions.php';

$year = isset($_GET['year']) ? (int)$_GET['year'] : null;
$month = isset($_GET['month']) ? (int)$_GET['month'] : null;

// Se pasa el HTML del calendario como respuesta
include 'includes/martian_calendar.php';
