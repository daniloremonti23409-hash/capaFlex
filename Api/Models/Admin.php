<?php
class Admin {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    // A Barreira de Segurança
    public function verificarAdmin($usuario_id) {
        $query = "SELECT perfil FROM usuarios WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $usuario_id);
        $stmt->execute();
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        return ($user && $user['perfil'] === 'admin');
    }

    // A Coleta de Dados do Dashboard
    public function getDashboardDados() {
        // 1. Soma o faturamento total
        $stmt = $this->conn->query("SELECT SUM(valor_total) as total FROM pedidos WHERE status != 'cancelado'");
        $total_vendas = $stmt->fetch(PDO::FETCH_ASSOC)['total'] ?? 0;

        // 2. Conta quantos pedidos estão pendentes
        $stmt = $this->conn->query("SELECT COUNT(*) as pendentes FROM pedidos WHERE status = 'pendente'");
        $pendentes = $stmt->fetch(PDO::FETCH_ASSOC)['pendentes'];

        // 3. Puxa os últimos 10 pedidos misturando com a tabela de usuários (JOIN)
        $query = "SELECT p.id, p.criado_em as data, u.nome as cliente, p.valor_total, p.status 
                  FROM pedidos p 
                  JOIN usuarios u ON p.usuario_id = u.id 
                  ORDER BY p.id DESC LIMIT 10";
        $stmt = $this->conn->query($query);
        $pedidos = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return [
            "faturamento" => $total_vendas,
            "pendentes" => $pendentes,
            "pedidos" => $pedidos
        ];
    }
public function atualizarStatusPedido($pedido_id, $novo_status) {
        $query = "UPDATE pedidos SET status = :status WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':status', $novo_status);
        $stmt->bindParam(':id', $pedido_id);
        
        return $stmt->execute();
    }


    }
?>