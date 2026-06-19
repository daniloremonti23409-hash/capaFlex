<?php
require_once '../config/Conexao.php';
require_once '../models/Pedido.php';

class PedidoController {
    private $db;
    private $pedido;

    public function __construct() {
        $banco = new Conexao();
        $this->db = $banco->getConexao();
        $this->pedido = new Pedido($this->db);
    }

    public function finalizar($dados) {
        // Verifica se o ID do usuário e os itens vieram do front-end
        if (!empty($dados->usuario_id) && !empty($dados->itens)) {
            
            if ($this->pedido->criarPedido($dados->usuario_id, $dados->valor_total, $dados->itens)) {
                http_response_code(201);
                echo json_encode(["status" => "sucesso", "mensagem" => "Pedido processado com sucesso!"]);
            } else {
                http_response_code(500);
                echo json_encode(["status" => "erro", "mensagem" => "Erro interno ao gravar o pedido no banco de dados."]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["status" => "erro", "mensagem" => "Dados inválidos. Faça login novamente para comprar."]);
        }
    }
public function listarMeusPedidos($usuario_id) {
        header('Content-Type: application/json');
        
        $banco = new Conexao();
        $db = $banco->getConexao();
        $pedidoModel = new Pedido($db);
        
        $pedidos = $pedidoModel->getPedidosPorUsuario($usuario_id);
        
        http_response_code(200);
        echo json_encode(["status" => "sucesso", "dados" => $pedidos]);
    }

    }
?>