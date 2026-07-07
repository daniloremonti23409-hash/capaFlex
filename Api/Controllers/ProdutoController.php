<?php
class ProdutoController {
    
    // --- LISTAR PRODUTOS (COM OU SEM FILTRO) ---
    public function listar() {
        header('Content-Type: application/json');
        
        // Captura os filtros que vêm do JavaScript na URL
        $busca = $_GET['busca'] ?? '';
        $categoria = $_GET['categoria'] ?? '';

        $banco = new Conexao();
        $db = $banco->getConexao();
        require_once '../models/Produto.php';
        $produtoModel = new Produto($db); 

        // Chama a busca inteligente
        $produtos = $produtoModel->buscarProdutos($busca, $categoria);

        http_response_code(200);
        echo json_encode(["status" => "sucesso", "dados" => $produtos]);
    }

    // --- SALVAR NOVO PRODUTO COM FOTO ---
    public function salvarProduto() {
        header('Content-Type: application/json');
        
        $nome = $_POST['nome'] ?? '';
        $descricao = $_POST['descricao'] ?? '';
        $preco = $_POST['preco'] ?? 0;
        $categoria_id = $_POST['categoria_id'] ?? 1;
        $estoque = $_POST['estoque'] ?? 10;
        
        if (empty($nome) || empty($preco)) {
            http_response_code(400);
            echo json_encode(["status" => "erro", "mensagem" => "Nome e preço são obrigatórios."]);
            return;
        }

        $imagem_url = 'default.png';
        
        // Upload Seguro
        if (isset($_FILES['imagem']) && $_FILES['imagem']['error'] === UPLOAD_ERR_OK) {
            $extensao = strtolower(pathinfo($_FILES['imagem']['name'], PATHINFO_EXTENSION));
            $extensoes_permitidas = ['jpg', 'jpeg', 'png', 'webp'];
            
            if (in_array($extensao, $extensoes_permitidas)) {
                $novoNome = uniqid('prod_') . '.' . $extensao;
                $caminhoDestino = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'Views' . DIRECTORY_SEPARATOR . 'img' . DIRECTORY_SEPARATOR . $novoNome;
                
                if (!file_exists(dirname($caminhoDestino))) {
                    mkdir(dirname($caminhoDestino), 0777, true);
                }
                
                if (move_uploaded_file($_FILES['imagem']['tmp_name'], $caminhoDestino)) {
                    $imagem_url = $novoNome;
                }
            }
        }

        $banco = new Conexao();
        $db = $banco->getConexao();
        require_once '../models/Produto.php';
        $produtoModel = new Produto($db); 
        
        if ($produtoModel->cadastrarProduto($categoria_id, $nome, $descricao, $preco, $estoque, $imagem_url)) {
            http_response_code(201);
            echo json_encode(["status" => "sucesso", "mensagem" => "Produto cadastrado com sucesso!"]);
        } else {
            http_response_code(500);
            echo json_encode(["status" => "erro", "mensagem" => "Erro ao salvar no banco de dados."]);
        }
    }

    // --- DELETAR PRODUTO ---
    public function deletar($id) {
        header('Content-Type: application/json');
        
        if (empty($id)) {
            http_response_code(400);
            echo json_encode(["status" => "erro", "mensagem" => "ID não fornecido."]);
            return;
        }

        $banco = new Conexao();
        $db = $banco->getConexao();
        require_once '../models/Produto.php';
        $produtoModel = new Produto($db);

        if ($produtoModel->deletarProduto($id)) {
            http_response_code(200);
            echo json_encode(["status" => "sucesso", "mensagem" => "Cadeira excluída do catálogo!"]);
        } else {
            http_response_code(500);
            echo json_encode(["status" => "erro", "mensagem" => "Erro ao excluir."]);
        }
    }
}
?>