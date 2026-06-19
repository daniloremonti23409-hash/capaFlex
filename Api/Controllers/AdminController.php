<?php
require_once '../config/Conexao.php';
require_once '../models/Admin.php';

class AdminController {
    
    // 1. Função que carrega os dados do painel
    public function carregarDashboard($usuario_id) {
        $banco = new Conexao();
        $db = $banco->getConexao();
        $admin = new Admin($db);

        // Se NÃO for admin, bloqueia imediatamente (Erro 403 Forbidden)
        if (!$admin->verificarAdmin($usuario_id)) {
            http_response_code(403);
            echo json_encode(["status" => "erro", "mensagem" => "Acesso restrito. Apenas administradores podem ver esta área."]);
            return;
        }

        // Se passar da barreira, busca os dados
        $dados = $admin->getDashboardDados();
        http_response_code(200);
        echo json_encode(["status" => "sucesso", "dados" => $dados]);
    }

    // 2. NOVA FUNÇÃO: Responde para a vitrine se o botão deve aparecer
    public function checarPermissao($usuario_id) {
        header('Content-Type: application/json'); // Garante que o PHP responda um JSON puro
        $banco = new Conexao();
        $db = $banco->getConexao();
        $admin = new Admin($db);

        // Retorna true ou false
        if ($admin->verificarAdmin($usuario_id)) {
            echo json_encode(["isAdmin" => true]);
        } else {
            echo json_encode(["isAdmin" => false]);
        }
    }


    // Adicione este método dentro da classe AdminController no seu Controllers/AdminController.php
    public function alterarStatus($dados) {
        header('Content-Type: application/json');
        $banco = new Conexao();
        $db = $banco->getConexao();
        $admin = new Admin($db);

        // Barreira dupla de segurança: impede requisições maliciosas feitas por fora da tela
        if (!$admin->verificarAdmin($dados->usuario_id)) {
            http_response_code(403);
            echo json_encode(["status" => "erro", "mensagem" => "Acesso negado."]);
            return;
        }

        if (!empty($dados->pedido_id) && !empty($dados->novo_status)) {
            if ($admin->atualizarStatusPedido($dados->pedido_id, $dados->novo_status)) {
                http_response_code(200);
                echo json_encode(["status" => "sucesso", "mensagem" => "Status do pedido #{$dados->pedido_id} atualizado para '{$dados->novo_status}'!"]);
            } else {
                http_response_code(500);
                echo json_encode(["status" => "erro", "mensagem" => "Erro interno ao atualizar o status."]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["status" => "erro", "mensagem" => "Dados incompletos."]);
        }
    }
}
?>