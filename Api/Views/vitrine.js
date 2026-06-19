// URL da nossa API
const API_URL = 'http://localhost/capaFlex/Api/Public/index.php?url=';
let itensCarrinho = [];

document.addEventListener('DOMContentLoaded', () => {
    carregarProdutos();
    gerenciarEstadoUsuario(); 
});

window.abrirCarrinho = function() {
    document.getElementById('cart-sidebar').classList.add('open');
    document.getElementById('cart-overlay').classList.add('open');
};

window.fecharCarrinho = function() {
    document.getElementById('cart-sidebar').classList.remove('open');
    document.getElementById('cart-overlay').classList.remove('open');
};

window.adicionarAoCarrinho = function(idProduto, nomeProduto, precoProduto, categoriaProduto) {
    const itemExistente = itensCarrinho.find(item => item.id === idProduto);
    
    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        itensCarrinho.push({
            id: idProduto,
            nome: nomeProduto,
            preco: parseFloat(precoProduto),
            categoria: categoriaProduto,
            quantidade: 1
        });
    }
    
    window.atualizarInterfaceCarrinho();
    window.abrirCarrinho(); 
};

window.removerDoCarrinho = function(idProduto) {
    itensCarrinho = itensCarrinho.filter(item => item.id !== idProduto);
    window.atualizarInterfaceCarrinho();
};

// --- REDIRECIONA PARA A TELA DE PAGAMENTO (NOVO CHECKOUT) ---
window.finalizarCompra = function() {
    if (itensCarrinho.length === 0) {
        alert("Adicione produtos ao carrinho antes de finalizar.");
        return;
    }

    const clienteId = localStorage.getItem('capaflex_user_id');
    
    if (!clienteId) {
        alert("Você precisa estar logado para finalizar uma compra!");
        window.location.href = 'index.html'; 
        return;
    }

    // Guarda o carrinho e manda para a página de dados de cartão
    localStorage.setItem('capaflex_cart', JSON.stringify(itensCarrinho));
    window.location.href = 'checkout.html';
};

window.atualizarInterfaceCarrinho = function() {
    const cartContainer = document.getElementById('cart-items');
    const subtotalElement = document.getElementById('cart-subtotal');
    const totalElement = document.getElementById('cart-total');
    
    cartContainer.innerHTML = ''; 
    let valorTotal = 0;

    if (itensCarrinho.length === 0) {
        cartContainer.innerHTML = `<div class="empty-cart"><p>Seu carrinho está vazio</p></div>`;
    } else {
        itensCarrinho.forEach(item => {
            valorTotal += item.preco * item.quantidade;
            const precoFormatado = item.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
            
            const itemElement = document.createElement('div');
            itemElement.className = 'cart-item';
            itemElement.innerHTML = `
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.nome}</div>
                    <div class="cart-item-category">${item.categoria}</div>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span class="cart-item-price">${precoFormatado}</span>
                        <span style="font-size: 12px; font-weight: 600;">Qtd: ${item.quantidade}</span>
                        <button onclick="window.removerDoCarrinho(${item.id})" style="border: none; background: none; color: #ef4444; cursor: pointer; display: flex; align-items: center;">
                            <span class="material-symbols-outlined" style="font-size: 18px;">delete</span>
                        </button>
                    </div>
                </div>
            `;
            cartContainer.appendChild(itemElement);
        });
    }

    const totalFormatado = valorTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    subtotalElement.textContent = totalFormatado;
    totalElement.textContent = totalFormatado;
};

// --- RENDERIZAÇÃO DOS PRODUTOS DA LOJA ---
async function carregarProdutos() {
    const grid = document.querySelector('.product-grid');
    const countElement = document.querySelector('.results-count');

    try {
        const response = await fetch(API_URL + 'produtos', { method: 'GET' });
        const resultado = await response.json();

        if (response.ok && resultado.status === 'sucesso') {
            grid.innerHTML = ''; 
            countElement.textContent = `${resultado.dados.length} produtos encontrados`;
            
            resultado.dados.forEach(produto => {
                const precoFormatado = parseFloat(produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

                const card = document.createElement('div');
                card.className = 'product-card';
                card.innerHTML = `
                    <div class="product-image">
                        <img src="img/${produto.imagem_url}" alt="${produto.nome}" class="img-fluida">
                    </div>
                    <div class="product-info">
                        <div class="category-tag">${produto.categoria || 'Lançamento'}</div>
                        <h3 class="product-title">${produto.nome}</h3>
                        <p class="product-desc">${produto.descricao}</p>
                        <div class="product-footer">
                            <span class="price">${precoFormatado}</span>
                            <button class="btn-add" 
                                data-id="${produto.id}" 
                                data-nome="${produto.nome}" 
                                data-preco="${produto.preco}" 
                                data-categoria="${produto.categoria}">
                                <span class="material-symbols-outlined" style="font-size: 18px; margin-right: 5px;">add_shopping_cart</span> Adicionar
                            </button>
                        </div>
                    </div>
                `;
                grid.appendChild(card);
            });
        } else {
            countElement.textContent = '0 produtos encontrados';
            grid.innerHTML = `<p>${resultado.mensagem}</p>`;
        }
    } catch (erro) {
        countElement.textContent = '';
        grid.innerHTML = `<p style="color: #ef4444;">Erro de conexão com o servidor.</p>`;
        console.error(erro);
    }
}

document.querySelector('.product-grid').addEventListener('click', function(e) {
    const botaoClicado = e.target.closest('.btn-add');
    if (botaoClicado) {
        const id = parseInt(botaoClicado.dataset.id);
        const nome = botaoClicado.dataset.nome;
        const preco = parseFloat(botaoClicado.dataset.preco);
        const category = botaoClicado.dataset.categoria;

        window.adicionarAoCarrinho(id, nome, preco, category);
    }
});

// --- GERENCIAMENTO DINÂMICO DA SESSÃO ---
async function gerenciarEstadoUsuario() {
    const userId = localStorage.getItem('capaflex_user_id');
    
    const btnLogin = document.getElementById('btn-login-vitrine');
    const userNameElement = document.getElementById('user-name');
    const btnPedidos = document.getElementById('btn-meus-pedidos');
    const btnAdmin = document.getElementById('btn-admin');
    const btnLogout = document.getElementById('btn-logout');

    if (!userId) {
        if(btnLogin) btnLogin.style.display = 'flex';
        if(userNameElement) userNameElement.style.display = 'none';
        if(btnPedidos) btnPedidos.style.display = 'none';
        if(btnAdmin) btnAdmin.style.display = 'none';
        if(btnLogout) btnLogout.style.display = 'none';
        return;
    }

    try {
        const response = await fetch(`${API_URL}verificar_usuario_detalhes&user_id=${userId}`);
        const resultado = await response.json();

        if (response.ok && resultado.status === 'sucesso') {
            if(btnLogin) btnLogin.style.display = 'none';
            if(userNameElement) {
                userNameElement.textContent = `Olá, ${resultado.dados.nome}!`;
                userNameElement.style.display = 'inline';
            }
            if(btnLogout) btnLogout.style.display = 'flex';

            // Verifica os perfis
            if (resultado.dados.perfil === 'admin') {
                if(btnAdmin) {
                    btnAdmin.style.display = 'flex';
                    btnAdmin.style.border = '1px solid #f43f5e';
                    btnAdmin.style.color = '#f43f5e';
                }
                if(btnPedidos) btnPedidos.style.display = 'none'; 
            } else {
                if(btnAdmin) btnAdmin.style.display = 'none';
                if(btnPedidos) btnPedidos.style.display = 'flex'; 
            }
        } else {
            localStorage.removeItem('capaflex_user_id');
            if(btnLogin) btnLogin.style.display = 'flex';
        }
    } catch (erro) {
        console.error("Erro ao processar sessão:", erro);
        if(btnLogin) btnLogin.style.display = 'flex';
    }
}

// --- LOGOUT RÁPIDO ---
window.deslogarUsuario = function() {
    localStorage.removeItem('capaflex_user_id');
    window.location.reload(); 
};