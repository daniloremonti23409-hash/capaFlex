<?php
class Produto {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    // --- FUNÇÃO INTELIGENTE DE BUSCA E FILTRO ---
    public function buscarProdutos($busca = '', $categoria = '') {
        // Começamos com uma query base que traz tudo
        $query = "SELECT * FROM produtos WHERE 1=1";
        
        // Se o usuário digitou algo, adicionamos a regra do LIKE
        if (!empty($busca)) {
            $query .= " AND nome LIKE :busca";
        }
        // Se o usuário clicou numa categoria, filtramos por ela
        if (!empty($categoria)) {
            $query .= " AND categoria_id = :categoria";
        }
        
        $query .= " ORDER BY id DESC";

        $stmt = $this->conn->prepare($query);
        
        // Substituímos as variáveis de forma segura contra Injeção de SQL
        if (!empty($busca)) {
            $termo = "%{$busca}%";
            $stmt->bindParam(':busca', $termo);
        }
        if (!empty($categoria)) {
            $stmt->bindParam(':categoria', $categoria);
        }
        
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // --- FUNÇÃO DE CADASTRO ---
    public function cadastrarProduto($categoria_id, $nome, $descricao, $preco, $estoque, $imagem_url) {
        $query = "INSERT INTO produtos (categoria_id, nome, descricao, preco, estoque, imagem_url) 
                  VALUES (:categoria_id, :nome, :descricao, :preco, :estoque, :imagem_url)";
        
        $stmt = $this->conn->prepare($query);
        
        $stmt->bindParam(':categoria_id', $categoria_id);
        $stmt->bindParam(':nome', $nome);
        $stmt->bindParam(':descricao', $descricao);
        $stmt->bindParam(':preco', $preco);
        $stmt->bindParam(':estoque', $estoque);
        $stmt->bindParam(':imagem_url', $imagem_url);
        
        return $stmt->execute();
    }

    // --- FUNÇÃO DE EXCLUSÃO ---
    public function deletarProduto($id) {
        $query = "DELETE FROM produtos WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        return $stmt->execute();
    }
}
?>