const API_URL = 'http://localhost/capaFlex/Api/Public/index.php?url=';
const userId = localStorage.getItem('capaflex_user_id');
let itensCheckout = [];
let valorTotalPedido = 0;
let metodoPagamento = 'cartao'; // Padrão

document.addEventListener('DOMContentLoaded', () => {
    if (!userId) {
        window.location.href = 'index.html';
        return;
    }
    
    const carrinhoSalvo = localStorage.getItem('capaflex_cart');
    if (carrinhoSalvo) {
        itensCheckout = JSON.parse(carrinhoSalvo);
    }

    if (itensCheckout.length === 0) {
        alert("O carrinho está vazio.");
        window.location.href = 'vitrine.html';
        return;
    }

    renderizarResumo();

    // --- NOVA FORMA DE ATIVAR OS BOTÕES (Mais Segura) ---
    const btnCartao = document.getElementById('btn-opt-cartao');
    const btnPix = document.getElementById('btn-opt-pix');

    if(btnCartao) {
        btnCartao.addEventListener('click', () => mudarPagamento('cartao'));
    }
    if(btnPix) {
        btnPix.addEventListener('click', () => mudarPagamento('pix'));
    }
});

// Função que faz a transição visual
function mudarPagamento(metodo) {
    metodoPagamento = metodo;
    const btnCartao = document.getElementById('btn-opt-cartao');
    const btnPix = document.getElementById('btn-opt-pix');
    const blocoCartao = document.getElementById('bloco-cartao');
    const blocoPix = document.getElementById('bloco-pix');
    const textoBtnPrincipal = document.getElementById('texto-btn');

    if (metodo === 'cartao') {
        btnCartao.classList.add('active');
        btnPix.classList.remove('active');
        blocoCartao.style.display = 'flex';
        blocoPix.style.display = 'none';
        textoBtnPrincipal.textContent = 'Confirmar e Pagar no Cartão';
    } else {
        btnPix.classList.add('active');
        btnCartao.classList.remove('active');
        blocoPix.style.display = 'block';
        blocoCartao.style.display = 'none';
        textoBtnPrincipal.textContent = 'Gerar Pagamento PIX';
    }
}

// Simula a cópia da chave PIX
window.copiarPix = function(e) {
    e.preventDefault();
    const btn = e.target;
    const textoOriginal = btn.innerHTML;
    btn.innerHTML = '<span class="material-symbols-outlined" style="font-size: 16px; vertical-align: middle;">check</span> Chave Copiada!';
    btn.style.background = '#10b981';
    
    setTimeout(() => {
        btn.innerHTML = textoOriginal;
        btn.style.background = '#0f172a';
    }, 2000);
};

function renderizarResumo() {
    const container = document.getElementById('resumo-itens');
    valorTotalPedido = 0;
    container.innerHTML = '';

    itensCheckout.forEach(item => {
        const subtotal = item.preco * item.quantidade;
        valorTotalPedido += subtotal;

        const precoFormatado = subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

        container.innerHTML += `
            <div class="item-resumo">
                <div>
                    <div class="item-resumo-nome">${item.nome}</div>
                    <div class="item-resumo-qtd">Quantidade: ${item.quantidade}</div>
                </div>
                <div class="item-resumo-preco">${precoFormatado}</div>
            </div>
        `;
    });

    const totalGeralFormatado = valorTotalPedido.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    document.getElementById('resumo-subtotal').textContent = totalGeralFormatado;
    document.getElementById('resumo-total').textContent = totalGeralFormatado;
}

async function processarPagamento() {
    const btn = document.getElementById('btn-pagar');
    const icone = document.getElementById('icone-btn');
    const texto = document.getElementById('texto-btn');

    btn.disabled = true;
    icone.textContent = 'autorenew';
    icone.style.animation = 'spin 1s linear infinite';
    
    texto.textContent = metodoPagamento === 'pix' ? 'Aguardando PIX...' : 'Processando Cartão...';

    const pacoteCheckout = {
        usuario_id: parseInt(userId),
        valor_total: valorTotalPedido,
        itens: itensCheckout
    };

    try {
        const response = await fetch(`${API_URL}finalizar_pedido`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pacoteCheckout)
        });

        const resultado = await response.json();

        if (response.ok && resultado.status === 'sucesso') {
            icone.textContent = 'check_circle';
            icone.style.animation = 'none';
            texto.textContent = 'Pagamento Aprovado!';
            btn.style.background = '#10b981'; 
            
            localStorage.removeItem('capaflex_cart');

            setTimeout(() => {
                window.location.href = 'meusPedidos.html';
            }, 2000);
            
        } else {
            alert(`Erro: ${resultado.mensagem}`);
            restaurarBotao(btn, icone, texto);
        }
    } catch (erro) {
        console.error("Falha ao enviar pedido:", erro);
        alert("Ocorreu um erro de comunicação com o servidor bancário.");
        restaurarBotao(btn, icone, texto);
    }
}

function restaurarBotao(btn, icone, texto) {
    btn.disabled = false;
    icone.textContent = 'lock';
    icone.style.animation = 'none';
    texto.textContent = metodoPagamento === 'pix' ? 'Gerar Pagamento PIX' : 'Confirmar e Pagar no Cartão';
}

const style = document.createElement('style');
style.innerHTML = `@keyframes spin { 100% { transform: rotate(360deg); } }`;
document.head.appendChild(style);