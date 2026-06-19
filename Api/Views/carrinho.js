document.getElementById('form-checkout').addEventListener('submit', async function(e) {
    e.preventDefault();

    // Pega as variáveis da memória
    const usuarioId = localStorage.getItem('capaflex_user_id');
    const carrinhoSalvo = localStorage.getItem('capaflex_cart');
    const itensCarrinho = carrinhoSalvo ? JSON.parse(carrinhoSalvo) : [];
    
    // Barreira de segurança: Se não tiver ID de usuário, manda pro login
    if (!usuarioId) {
        alert("Sua sessão expirou. Por favor, faça login novamente.");
        window.location.href = 'index.html';
        return;
    }

    let valorTotal = itensCarrinho.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);

    // O pacote de dados (JSON) agora respeita as suas tabelas
    const dadosPedido = {
        usuario_id: usuarioId,
        valor_total: valorTotal,
        itens: itensCarrinho
    };

    try {
        const response = await fetch('http://localhost/capaFlex/Api/Public/index.php?url=checkout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosPedido)
        });

        const resultado = await response.json();

        if (response.ok && resultado.status === 'sucesso') {
            alert("🎉 Pedido salvo com sucesso nas tabelas oficiais da Capaflex!");
            localStorage.removeItem('capaflex_cart'); 
            window.location.href = 'vitrine.html';
        } else {
            alert("Erro ao processar: " + resultado.mensagem);
        }
    } catch (erro) {
        alert("Erro de comunicação com o servidor.");
        console.error(erro);
    }
});