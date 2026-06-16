// URL da nossa API
const API_URL = 'http://localhost/capaFlex/Api/Public/index.php?url=';

// Assim que a tela carregar, a função dispara
document.addEventListener('DOMContentLoaded', () => {
    carregarProdutos();
});

async function carregarProdutos() {
    const grid = document.getElementById('product-grid');
    const countElement = document.querySelector('.results-count');

    try {
        // Faz a requisição GET para o endpoint de produtos
        const response = await fetch(API_URL + 'produtos', {
            method: 'GET'
        });

        const resultado = await response.json();

        if (response.ok && resultado.status === 'sucesso') {
            grid.innerHTML = ''; // Limpa o grid
            countElement.textContent = `${resultado.dados.length} produtos encontrados`;
            
            // Loop para criar um cartão HTML para cada produto do banco de dados
            resultado.dados.forEach(produto => {
                
                // Formata o valor numérico para a moeda Real (R$)
                const precoFormatado = parseFloat(produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

                const card = document.createElement('div');
                card.className = 'product-card';
                card.innerHTML = `
                    <div class="product-image">
                        📷 Imagem: ${produto.imagem_url}
                    </div>
                    <div class="product-info">
                        <div class="category-tag">${produto.categoria || 'Sem categoria'}</div>
                        <h3 class="product-title">${produto.nome}</h3>
                        <p class="product-desc">${produto.descricao}</p>
                        <div class="product-footer">
                            <span class="price">${precoFormatado}</span>
                            <button class="btn-add" onclick="adicionarAoCarrinho(${produto.id}, '${produto.nome}', ${produto.preco})">
                                🛒 Adicionar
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
        grid.innerHTML = `<p style="color: red;">Erro de conexão com o servidor ao buscar o catálogo.</p>`;
        console.error(erro);
    }
}

// Função placeholder para o carrinho
function adicionarAoCarrinho(idProduto, nomeProduto, precoProduto) {
    alert(`A cadeira "${nomeProduto}" foi adicionada ao seu carrinho!`);
}