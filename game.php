<?php
header('Content-Type: application/json');
$file = 'state.json';
$action = $_GET['action'] ?? 'get';
$init = ['plateau' => array_fill(0, 14, 5), 'score' => ['Nord' => 0, 'Sud' => 0], 'tour' => 'Sud', 'fini' => false, 'msg' => 'Joueur Sud commence'];

if ($action === 'get') {
    echo file_exists($file) ? file_get_contents($file) : json_encode($init);

} elseif ($action === 'save') {
    $data = file_get_contents('php://input');
    file_put_contents($file, $data);
    echo $data;

} elseif ($action === 'reset') {
    $json = json_encode($init);
    file_put_contents($file, $json);
    echo $json;
}
?>
