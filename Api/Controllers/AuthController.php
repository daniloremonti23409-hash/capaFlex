<?php
require_once '../config/Conexao.php';
require_once '../models/Usuario.php';

class AuthController {
    private $db;
    private $usuario;

    public function __construct() {
        $banco = new Conexao();
        $this->db = $banco->getConexao();
        $this->usuario = new Usuario($this->db);
    }

    public function cadastrar($dados) {
        if (!empty($dados->nome_completo) && !empty($dados->email) && !empty($dados->senha) && !empty($dados->confirmar_senha)) {
            
            if ($dados->senha !== $dados->confirmar_senha) {
                http_response_code(400);
                echo json_encode(["status" => "erro", "mensagem" => "As senhas não coincidem."]);
                return;
            }

            $this->usuario->nome_completo = $dados->nome_completo;
            $this->usuario->email = $dados->email;
            $this->usuario->telefone = $dados->telefone ?? null;
            $this->usuario->senha = $dados->senha;

            if ($this->usuario->cadastrar()) {
                http_response_code(201);
                echo json_encode(["status" => "sucesso", "mensagem" => "Conta criada com sucesso!"]);
            } else {
                http_response_code(400);
                echo json_encode(["status" => "erro", "mensagem" => "Não foi possível cadastrar. O e-mail já pode estar em uso."]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["status" => "erro", "mensagem" => "Dados incompletos. Preencha todos os campos obrigatórios."]);
        }
    }

    public function login($dados) {
        if (!empty($dados->email) && !empty($dados->senha)) {
            
            $this->usuario->email = $dados->email;
            $this->usuario->senha = $dados->senha;

            if ($this->usuario->login()) {
                http_response_code(200);
                echo json_encode([
                    "status" => "sucesso", 
                    "mensagem" => "Login realizado com sucesso!",
                    "dados" => [
                        "id" => $this->usuario->id,
                        "nome" => $this->usuario->nome_completo
                    ]
                ]);
            } else {
                http_response_code(401);
                echo json_encode(["status" => "erro", "mensagem" => "E-mail ou senha incorretos."]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["status" => "erro", "mensagem" => "Informe e-mail e senha."]);
        }
    }
}
?>