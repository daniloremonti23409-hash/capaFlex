<?php
require_once '../controllers/AuthController.php';
require_once '../controllers/ProdutoController.php';

$url = isset($_GET['url']) ? $_GET['url'] : '';
$dados = json_decode(file_get_contents("php://input"));

$authController = new AuthController();
$produtoController = new ProdutoController();

switch ($url) {
    case 'cadastro':
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $authController->cadastrar($dados);
        } else {
            http_response_code(405);
            echo json_encode(["mensagem" => "Método não permitido. Utilize POST."]);
        }
        break;

    case 'login':
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $authController->login($dados);
        } else {
            http_response_code(405);
            echo json_encode(["mensagem" => "Método não permitido. Utilize POST."]);
        }
        break;

    case 'produtos':
        if ($_SERVER['REQUEST_METHOD'] === 'GET') {
            $produtoController->listar();
        } else {
            http_response_code(405);
            echo json_encode(["mensagem" => "Método não permitido. Utilize GET."]);
        }
        break;

    default:
        http_response_code(404);
        echo json_encode(["mensagem" => "Rota não encontrada na API da Capaflex."]);
        break;
}
?>
