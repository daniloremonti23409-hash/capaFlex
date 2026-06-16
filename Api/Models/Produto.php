<?php
class Produto {
    private $conn;
    private $tabela = "produtos";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function listarTodos() {
        // Faz um JOIN para trazer o nome da categoria junto com o produto
        $query = "SELECT p.id, p.nome, p.descricao, p.preco, p.imagem_url, c.nome as categoria 
                  FROM " . $this->tabela . " p
                  LEFT JOIN categorias c ON p.categoria_id = c.id
                  WHERE p.ativo = 1
                  ORDER BY p.id DESC";

        $stmt = $this->conn->prepare($query);
        $stmt->execute();

        return $stmt;
    }
}
?>