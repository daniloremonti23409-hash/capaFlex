<?php
class Pedido {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function criarPedido($usuario_id, $valor_total, $itens) {
        try {
            $this->conn->beginTransaction();

            // 1. Salva o pedido principal (usando sua estrutura exata)
            $queryPedido = "INSERT INTO pedidos (usuario_id, valor_total, valor_frete, status) 
                            VALUES (:usuario_id, :valor_total, 0.00, 'pendente')";
            
            $stmt = $this->conn->prepare($queryPedido);
            $stmt->bindParam(":usuario_id", $usuario_id);
            $stmt->bindParam(":valor_total", $valor_total);
            $stmt->execute();

            $pedido_id = $this->conn->lastInsertId();

            // 2. Salva na tabela pedido_itens (respeitando sua foreign key)
            $queryItem = "INSERT INTO pedido_itens (pedido_id, produto_id, quantidade, preco_unitario) 
                          VALUES (:pedido_id, :produto_id, :quantidade, :preco_unitario)";
            
            $stmtItem = $this->conn->prepare($queryItem);

            foreach ($itens as $item) {
                $stmtItem->bindParam(":pedido_id", $pedido_id);
                $stmtItem->bindParam(":produto_id", $item->id);
                $stmtItem->bindParam(":quantidade", $item->quantidade);
                $stmtItem->bindParam(":preco_unitario", $item->preco);
                $stmtItem->execute();
            }

            $this->conn->commit();
            return true;

        } catch (Exception $e) {
            $this->conn->rollBack();
            return false;
        }
    }
public function getPedidosPorUsuario($usuario_id) {
        // Busca os pedidos do mais recente para o mais antigo
        $query = "SELECT id, valor_total, status, criado_em FROM pedidos WHERE usuario_id = :usuario_id ORDER BY id DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':usuario_id', $usuario_id);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    }
?>