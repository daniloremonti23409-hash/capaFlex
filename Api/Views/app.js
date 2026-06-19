// URL base da sua API PHP
const API_URL = 'http://localhost/capaFlex/Api/Public/index.php?url=';

// Função para alternar entre as abas visualmente
function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.form-content').forEach(f => f.classList.remove('active'));
    
    if (tabName === 'login') {
        document.querySelectorAll('.tab')[0].classList.add('active');
        document.getElementById('form-login').classList.add('active');
    } else {
        document.querySelectorAll('.tab')[1].classList.add('active');
        document.getElementById('form-cadastro').classList.add('active');
    }
    
    esconderAlerta();
}

// Função para exibir mensagens na tela
function mostrarAlerta(mensagem, tipo) {
    const alerta = document.getElementById('mensagem-alerta');
    alerta.textContent = message = mensagem;
    alerta.className = `alerta ${tipo}`; // 'sucesso' ou 'erro'
}

function esconderAlerta() {
    document.getElementById('mensagem-alerta').className = 'alerta oculta';
}

// Evento de envio do formulário de CADASTRO
document.getElementById('form-cadastro').addEventListener('submit', async function(e) {
    e.preventDefault(); // Evita que a página recarregue

    const dados = {
        nome: document.getElementById('cad-nome').value, // CORRIGIDO: mudado de nome_completo para nome
        email: document.getElementById('cad-email').value,
        telefone: document.getElementById('cad-telefone').value,
        senha: document.getElementById('cad-senha').value,
        confirmar_senha: document.getElementById('cad-confirmar').value
    };

    try {
        const response = await fetch(API_URL + 'cadastro', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });

        const resultado = await response.json();

        if (response.ok) {
            mostrarAlerta(resultado.mensagem, 'sucesso');
            document.getElementById('form-cadastro').reset();
            setTimeout(() => switchTab('login'), 2000); // Vai pro login após 2s
        } else {
            mostrarAlerta(resultado.mensagem, 'erro');
        }
    } catch (erro) {
        mostrarAlerta("Erro de conexão com o servidor.", 'erro');
    }
});

// Evento de envio do formulário de LOGIN
document.getElementById('form-login').addEventListener('submit', async function(e) {
    e.preventDefault();

    const dados = {
        email: document.getElementById('login-email').value,
        senha: document.getElementById('login-senha').value
    };

    try {
        const response = await fetch(API_URL + 'login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });

        const resultado = await response.json();

        if (response.ok) {
            mostrarAlerta(`Bem-vindo(a), ${resultado.dados.nome}! Redirecionando...`, 'sucesso');
        
            localStorage.setItem('capaflex_user_id', resultado.dados.id);
            // Redireciona para a tela principal da loja após 1,5 segundos
            setTimeout(() => {
                window.location.href = 'vitrine.html';
            }, 1500);
            
        } else {
            mostrarAlerta(resultado.mensagem, 'erro');
        }
    } catch (erro) {
        mostrarAlerta("Erro de conexão com o servidor.", 'erro');
        console.error(erro); 
    }
});