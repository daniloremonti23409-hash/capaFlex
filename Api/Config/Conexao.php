<?php

class Conexao {
    // Propriedades privadas para proteger as credenciais do banco
    private $host = "localhost";
    private $db_name = "capaflex_db";
    private $username = "root";
    private $password = ""; 
    
    // Propriedade que vai armazenar a instância da conexão PDO
    private $conn;

    // Método principal para gerar e retornar a conexão
    public function getConexao() {
        $this->conn = null;

        try {
            // Instancia o PDO passando os dados estruturados
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=utf8", 
                $this->username, 
                $this->password
            );
            
            // Define o modo de erro do PDO para lançar exceções, facilitando o debug
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            
        } catch(PDOException $exception) {
            // Caso ocorra um erro, preparamos o cabeçalho JSON e exibimos a falha
            header('Access-Control-Allow-Origin: *');
            header('Content-Type: application/json; charset=UTF-8');
            
            echo json_encode([
                "status" => "erro", 
                "mensagem" => "Falha ao conectar com o banco Capaflex: " . $exception->getMessage()
            ]);
            exit; // Interrompe o script para não executar mais nada caso o banco esteja fora do ar
        }

        // Retorna a conexão bem-sucedida
        return $this->conn;
    }
}

?>