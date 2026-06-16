<?php
require_once '../config/Conexao.php';
require_once '../models/Produto.php';

class ProdutoController {
    private $db;
    private $produto;

    public function __construct() {
        $banco = new Conexao();
        $this->db = $banco->getConexao();
        $this->produto = new Produto($this->db);
    }

    public function listar() {
        $stmt = $this->produto->listarTodos();
        $num = $stmt->rowCount();

        if ($num > 0) {
            $produtos_arr = array();
            $produtos_arr["status"] = "sucesso";
            $produtos_arr["dados"] = array();

            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                extract($row);
                $produto_item = array(
                    "id" => $id,
                    "nome" => $nome,
                    "descricao" => $descricao,
                    "preco" => $preco,
                    "categoria" => $categoria,
                    "imagem_url" => $imagem_url
                );
                array_push($produtos_arr["dados"], $produto_item);
            }

            http_response_code(200);
            echo json_encode($produtos_arr);
        } else {
            http_response_code(404);
            echo json_encode(["status" => "vazio", "mensagem" => "Nenhum produto encontrado no catálogo."]);
        }
    }
}
?>