<?php

class Usuario {
    private $conn;
    private $tabela = "usuarios";

    public $id;
    public $nome_completo;
    public $email;
    public $telefone;
    public $senha;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function cadastrar() {
        if($this->emailExiste()) {
            return false; 
        }

        $query = "INSERT INTO " . $this->tabela . " SET nome_completo=:nome, email=:email, telefone=:telefone, senha_hash=:senha";
        $stmt = $this->conn->prepare($query);

        $this->nome_completo = htmlspecialchars(strip_tags($this->nome_completo));
        $this->email = htmlspecialchars(strip_tags($this->email));
        $this->telefone = htmlspecialchars(strip_tags($this->telefone));

        $senha_criptografada = password_hash($this->senha, PASSWORD_BCRYPT);

        $stmt->bindParam(":nome", $this->nome_completo);
        $stmt->bindParam(":email", $this->email);
        $stmt->bindParam(":telefone", $this->telefone);
        $stmt->bindParam(":senha", $senha_criptografada);

        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    public function login() {
        $query = "SELECT id, nome_completo, senha_hash FROM " . $this->tabela . " WHERE email = :email LIMIT 0,1";
        $stmt = $this->conn->prepare($query);

        $this->email = htmlspecialchars(strip_tags($this->email));
        $stmt->bindParam(":email", $this->email);
        $stmt->execute();

        if($stmt->rowCount() > 0) {
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if(password_verify($this->senha, $row['senha_hash'])) {
                $this->id = $row['id'];
                $this->nome_completo = $row['nome_completo'];
                return true; 
            }
        }
        return false; 
    }

    private function emailExiste() {
        $query = "SELECT id FROM " . $this->tabela . " WHERE email = :email LIMIT 0,1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":email", $this->email);
        $stmt->execute();

        return $stmt->rowCount() > 0;
    }
}
?>