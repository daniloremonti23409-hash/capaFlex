<?php
require_once '../controllers/AuthController.php';
require_once '../controllers/ProdutoController.php';
require_once '../controllers/PedidoController.php';
require_once '../controllers/AdminController.php';

$url = isset($_GET['url']) ? $_GET['url'] : '';
$dados = json_decode(file_get_contents("php://input"));

$authController = new AuthController();
$produtoController = new ProdutoController();
$pedidoController = new PedidoController();
$adminController = new AdminController();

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

    // --- ROTA BIFURCADA (Única e unificada) ---
    case 'produtos':
        if ($_SERVER['REQUEST_METHOD'] === 'GET') {
            $produtoController->listar();
        } elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $produtoController->salvarProduto();
        } elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
            // Nova rota para capturar a exclusão
            $id = $_GET['id'] ?? null;
            $produtoController->deletar($id);
        } else {
            http_response_code(405);
            echo json_encode(["mensagem" => "Método não permitido para esta rota."]);
        }
        break;

    case 'finalizar_pedido':
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $pedidoController->finalizar($dados);
        } else {
            http_response_code(405);
            echo json_encode(["mensagem" => "Método não permitido. Utilize POST."]);
        }
        break;

    case 'dashboard':
        $usuario_id = $_GET['user_id'] ?? null;
        if ($_SERVER['REQUEST_METHOD'] === 'GET' && $usuario_id) {
            $adminController->carregarDashboard($usuario_id);
        } else {
            http_response_code(400);
            echo json_encode(["status" => "erro", "mensagem" => "ID de usuário ausente."]);
        }
        break;

    case 'verificar_admin':
        $usuario_id = $_GET['user_id'] ?? null;
        if ($usuario_id) {
            $adminController->checarPermissao($usuario_id);
        }
        break;      
        
    case 'atualizar_status':
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $adminController->alterarStatus($dados);
        } else {
            http_response_code(405);
            echo json_encode(["mensagem" => "Método não permitido."]);
        }
        break;

    case 'verificar_usuario_detalhes':
        header('Content-Type: application/json');
        $usuario_id = $_GET['user_id'] ?? null;
        
        if ($usuario_id) {
            $banco = new Conexao();
            $db = $banco->getConexao();
            
            $query = "SELECT nome, perfil FROM usuarios WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $usuario_id);
            $stmt->execute();
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($user) {
                http_response_code(200);
                echo json_encode([
                    "status" => "sucesso",
                    "dados" => [
                        "nome" => $user['nome'],
                        "perfil" => $user['perfil']
                    ]
                ]);
            } else {
                http_response_code(404);
                echo json_encode(["status" => "erro", "mensagem" => "Usuário não encontrado."]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["status" => "erro", "mensagem" => "ID não fornecido."]);
        }
        break;

    case 'meus_pedidos':
        $usuario_id = $_GET['user_id'] ?? null;
        if ($_SERVER['REQUEST_METHOD'] === 'GET' && $usuario_id) {
            $pedidoController->listarMeusPedidos($usuario_id);
        } else {
            http_response_code(400);
            echo json_encode(["status" => "erro", "mensagem" => "ID do usuário não fornecido."]);
        }
        break;

    // --- DEFAULT: Sempre a última instrução do switch ---
    default:
        http_response_code(404);
        echo json_encode(["mensagem" => "Rota não encontrada na API da Capaflex."]);
        break;
}
?>